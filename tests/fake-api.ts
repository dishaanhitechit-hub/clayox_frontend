import type { Channel } from "@/services/session";

/** A browser's shared parts: one refresh cookie, one lock, and messages between tabs. */
export class FakeBrowser {
  /** The refresh token the cookie holds, or null. */
  cookie: number | null = null;
  person = "session-1";
  /** The API ends the session when an old token is used again. */
  reused = false;
  refreshes = 0;
  valid = new Set<string>();
  sent: { url: string; token: string | null; body: string }[] = [];
  refreshAnswer: (() => Response) | null = null;

  private generation = 0;
  private queue: Promise<unknown> = Promise.resolve();
  private channels: Channel[] = [];

  signedIn(person = "session-1"): this {
    this.person = person;
    this.cookie = this.generation = 1;
    return this;
  }

  readonly locks = {
    request: (_name: string, work: () => Promise<unknown>) => {
      const result = this.queue.then(work);
      this.queue = result.catch(() => {});
      return result;
    },
  } as unknown as Pick<LockManager, "request">;

  channel(): Channel {
    const channel: Channel = {
      onmessage: null,
      postMessage: (data) => this.channels.filter((other) => other !== channel)
        .forEach((other) => other.onmessage?.({ data } as MessageEvent)),
    };
    this.channels.push(channel);
    return channel;
  }

  readonly fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request
      ? input : new Request(new URL(String(input), "http://localhost:3000"), init);
    const path = new URL(request.url).pathname;
    const token = request.headers.get("Authorization")?.replace("Bearer ", "") ?? null;
    const body = await request.text();
    this.sent.push({ url: path, token, body });

    if (path === "/api/auth/refresh") return this.refresh();
    if (path === "/api/auth/login") {
      this.signedIn(this.person);
      return this.tokens();
    }
    if (path === "/api/auth/logout") {
      this.cookie = null;
      this.valid.clear();
      return json({ data: { ok: true } });
    }
    const accepted = token !== null && this.valid.has(token);
    if (path === "/api/slow") await new Promise((resolve) => setTimeout(resolve, 40));
    if (!accepted) return apiError(401, "TOKEN_EXPIRED");
    return json({ data: { path, body } });
  }) as typeof fetch;

  private async refresh(): Promise<Response> {
    this.refreshes += 1;
    if (this.refreshAnswer) return this.refreshAnswer();
    const presented = this.cookie;
    await new Promise((resolve) => setTimeout(resolve, 5)); // the server needs a moment
    if (presented === null) return apiError(401, "NOT_AUTHENTICATED");
    if (presented !== this.generation) {
      this.reused = true;
      return apiError(401, "SESSION_ENDED");
    }
    this.generation += 1;
    this.cookie = this.generation;
    return this.tokens();
  }

  private tokens(): Response {
    const token = accessToken(this.person, this.sent.length);
    this.valid.add(token);
    return json({ data: { access_token: token, expires_in: 900 } });
  }
}

export function accessToken(sessionId: string, serial: number): string {
  return `x.${btoa(JSON.stringify({ sid: sessionId, serial }))}.x`;
}

export function json(body: unknown, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { "Content-Type": "application/json", ...headers },
  });
}

export function apiError(
  status: number, code: string, message = code, fields: unknown = null, headers?: HeadersInit,
): Response {
  return json({ error: { code, message, fields, correlation_id: "ref-1" } }, status, headers);
}
