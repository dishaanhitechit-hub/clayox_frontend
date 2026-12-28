/**
 * The signed-in session of this browser tab.
 *
 * The access token lives only in this object. The refresh token is an HttpOnly
 * cookie shared by all tabs, and works once: sending an old one again more than
 * ten seconds later ends the session. So everything that reads or replaces the
 * cookie runs under one lock shared by all tabs.
 */
import { ApiError, errorFromResponse, networkError } from "@/services/api-error";

/** none: was never signed in here. left: chose to sign out, maybe in another tab. */
export type SignedOutReason = "none" | "expired" | "left";

export type SessionState =
  | { status: "starting" }
  | { status: "unreachable"; message: string }
  | { status: "signed-out"; reason: SignedOutReason }
  | { status: "signed-in"; sessionId: string };

type Message = { type: "signed-in" | "signed-out"; sessionId: string };

/** The part of BroadcastChannel that is used, so tests can replace it. */
export interface Channel {
  postMessage(message: Message): void;
  onmessage: ((event: MessageEvent<Message>) => void) | null;
}

export interface SessionOptions {
  fetch?: typeof fetch;
  locks?: Pick<LockManager, "request"> | null;
  channel?: Channel | null;
}

const LOCK = "clayox-session";
const TIMEOUT_MS = 30_000;

export class Session {
  private token: string | null = null;
  private current: SessionState = { status: "starting" };
  private refreshing: Promise<string> | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly fetch: typeof fetch;
  private readonly locks: Pick<LockManager, "request"> | null;
  private readonly channel: Channel | null;

  constructor(options: SessionOptions = {}) {
    this.fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
    // Browsers offer locks only on https and localhost.
    this.locks = options.locks !== undefined
      ? options.locks : globalThis.navigator?.locks ?? null;
    this.channel = options.channel !== undefined
      ? options.channel
      : typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(LOCK);
    if (this.channel) this.channel.onmessage = ({ data }) => this.heard(data);
  }

  // ---- for React's useSyncExternalStore

  readonly state = (): SessionState => this.current;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  // ---- signing in and out

  /** On page load: the cookie may still hold a valid session. */
  async start(): Promise<void> {
    if (this.current.status === "unreachable") this.change({ status: "starting" });
    if (this.current.status !== "starting") return;
    await this.refresh(null).catch((error: unknown) => {
      if (this.current.status !== "starting") return;
      this.change({
        status: "unreachable",
        message: error instanceof ApiError ? error.message : networkError().message,
      });
    });
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.locked(async () => {
      await this.accept(await this.post("/api/auth/login", { email, password, client: "web" }));
    });
    this.announce("signed-in");
  }

  /** everywhere: end the person's sessions on all devices. */
  async signOut({ everywhere = false } = {}): Promise<void> {
    if (everywhere) {
      const response = await this.authorizedFetch(
        new Request(new URL("/api/auth/logout-all", location.origin), { method: "POST" }),
      );
      if (!response.ok) throw await errorFromResponse(response);
    }
    await this.locked(async () => {
      const response = await this.post("/api/auth/logout", {}, this.token);
      if (!response.ok) throw await errorFromResponse(response);
    });
    this.announce("signed-out");
    this.end("left");
  }

  // ---- requests

  /** Adds the access token. After a 401, gets a new token and tries once more. */
  readonly authorizedFetch = async (request: Request): Promise<Response> => {
    const spare = request.clone(); // a body can be sent only once
    const token = this.token ?? await this.refresh(null);
    const owner = this.sessionId();
    const response = await this.send(request, token);
    if (response.status !== 401) return response;

    const newToken = await this.refresh(token);
    // Someone else may have signed in from another tab. Never repeat it as them.
    if (this.sessionId() !== owner) throw signedOut();
    const retried = await this.send(spare, newToken);
    if (retried.status === 401) this.end("expired");
    return retried;
  };

  /** refused: the token that did not work. Requests that fail together share one refresh. */
  private refresh(refused: string | null): Promise<string> {
    if (this.current.status === "signed-out") return Promise.reject(signedOut());
    if (this.token && this.token !== refused) return Promise.resolve(this.token);
    this.refreshing ??= this.locked(() => this.exchangeCookie())
      .finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  private async exchangeCookie(): Promise<string> {
    // It may have waited for the lock while the person signed out or in.
    if (this.current.status === "signed-out") throw signedOut();
    const before = this.sessionId();
    const response = await this.post("/api/auth/refresh", {});
    if (response.status === 401) {
      this.end(before === null ? "none" : "expired");
      throw signedOut();
    }
    return this.accept(response);
  }

  private async accept(response: Response): Promise<string> {
    if (!response.ok) throw await errorFromResponse(response);
    const body = await response.json() as { data: { access_token: string } };
    const token = body.data.access_token;
    this.token = token;
    const sessionId = sessionIdOf(token);
    if (this.sessionId() !== sessionId) this.change({ status: "signed-in", sessionId });
    return token;
  }

  private post(path: string, body: object, token?: string | null): Promise<Response> {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return this.fetch(path, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
      keepalive: true, // finish even if the page closes, or the new cookie is lost
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch(() => { throw networkError(); });
  }

  private send(request: Request, token: string): Promise<Response> {
    request.headers.set("Authorization", `Bearer ${token}`);
    return this.fetch(request).catch((error: unknown) => {
      if (request.signal.aborted) throw error;
      throw networkError();
    });
  }

  // ---- state

  private sessionId(): string | null {
    return this.current.status === "signed-in" ? this.current.sessionId : null;
  }

  private end(reason: SignedOutReason): void {
    this.token = null;
    if (this.current.status !== "signed-out") this.change({ status: "signed-out", reason });
  }

  private change(state: SessionState): void {
    this.current = state;
    this.listeners.forEach((listener) => listener());
  }

  private announce(type: Message["type"]): void {
    const sessionId = this.sessionId();
    if (sessionId) this.channel?.postMessage({ type, sessionId });
  }

  /** Another tab signed in or out. All tabs share one cookie, so follow it. */
  private heard({ type, sessionId }: Message): void {
    const mine = this.sessionId();
    if (type === "signed-out") {
      if (mine === sessionId) this.end("left");
    } else if (mine !== sessionId) {
      this.token = null;
      this.change({ status: "starting" });
      void this.start();
    }
  }

  private async locked<T>(work: () => Promise<T>): Promise<T> {
    return this.locks ? await this.locks.request(LOCK, work) as T : work();
  }
}

function signedOut(): ApiError {
  return new ApiError(401, "SESSION_ENDED", "Your sign-in has ended. Please sign in again.");
}

/** The session id inside the token. Only used to notice that the person changed. */
function sessionIdOf(token: string): string {
  try {
    const part = (token.split(".")[1] ?? "").replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(part)) as { sid?: unknown };
    if (typeof claims.sid === "string") return claims.sid;
  } catch {
    // Falls through: an unreadable token is treated as its own session.
  }
  return token;
}

export const session = new Session();
