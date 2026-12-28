import { beforeEach, describe, expect, it } from "vitest";

import { Session } from "@/services/session";

import { apiError, FakeBrowser } from "./fake-api";

let browser: FakeBrowser;
const tab = () => new Session({
  fetch: browser.fetch, locks: browser.locks, channel: browser.channel(),
});
const get = (session: Session, path = "/api/projects") =>
  session.authorizedFetch(new Request(`http://localhost:3000${path}`));

beforeEach(() => { browser = new FakeBrowser(); });

describe("opening the app", () => {
  it("continues the session of the cookie", async () => {
    browser.signedIn();
    const session = tab();
    await session.start();
    expect(session.state()).toEqual({ status: "signed-in", sessionId: "session-1" });
  });

  it("asks for sign-in without a cookie", async () => {
    const session = tab();
    await session.start();
    expect(session.state()).toEqual({ status: "signed-out", reason: "none" });
  });

  it("refreshes once, even when React starts it twice", async () => {
    browser.signedIn();
    const session = tab();
    await Promise.all([session.start(), session.start()]);
    expect(browser.refreshes).toBe(1);
  });

  it("does not sign out when the server cannot be reached, and can try again", async () => {
    browser.signedIn();
    browser.refreshAnswer = () => { throw new TypeError("offline"); };
    const session = tab();
    await session.start();
    expect(session.state().status).toBe("unreachable");

    browser.refreshAnswer = null;
    await session.start();
    expect(session.state().status).toBe("signed-in");
  });
});

describe("an expired access token", () => {
  let session: Session;
  beforeEach(async () => {
    browser.signedIn();
    session = tab();
    await session.start();
    browser.valid.clear();
    browser.refreshes = 0;
    browser.sent = [];
  });

  it("is replaced, and the request is sent again with its body", async () => {
    const response = await session.authorizedFetch(new Request(
      "http://localhost:3000/api/projects", { method: "POST", body: '{"name":"A"}' },
    ));
    expect(response.status).toBe(200);
    expect(browser.sent.map((item) => item.url))
      .toEqual(["/api/projects", "/api/auth/refresh", "/api/projects"]);
    expect(browser.sent[2]!.body).toBe('{"name":"A"}');
    expect(browser.sent[2]!.token).not.toBe(browser.sent[0]!.token);
  });

  it("is refreshed once for many requests that fail together", async () => {
    const responses = await Promise.all(Array.from({ length: 8 }, () => get(session)));
    expect(responses.every((response) => response.ok)).toBe(true);
    expect(browser.refreshes).toBe(1);
  });

  it("is not refreshed again for a late 401 of the old token", async () => {
    const late = get(session, "/api/slow"); // answers after the refresh below is done
    await get(session);
    expect(browser.refreshes).toBe(1);
    expect((await late).status).toBe(200);
    expect(browser.refreshes).toBe(1);
  });

  it("ends the session when the refresh is refused", async () => {
    browser.cookie = null;
    await expect(get(session)).rejects.toMatchObject({ status: 401 });
    expect(session.state()).toEqual({ status: "signed-out", reason: "expired" });
    await expect(get(session)).rejects.toMatchObject({ status: 401 });
    expect(browser.refreshes).toBe(1); // no more attempts once signed out
  });

  it("keeps the session when the refresh fails for another reason", async () => {
    browser.refreshAnswer = () => apiError(503, "SERVER_ERROR");
    await expect(get(session)).rejects.toMatchObject({ status: 503 });
    expect(session.state().status).toBe("signed-in");
  });

  it("does not try forever when the new token is refused too", async () => {
    const never = new Session({
      locks: null, channel: null,
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const path = input instanceof Request ? new URL(input.url).pathname : String(input);
        return path === "/api/auth/refresh" ? browser.fetch(input, init) : apiError(401, "X");
      }) as typeof fetch,
    });
    await never.start();
    browser.refreshes = 0;
    expect((await get(never)).status).toBe(401);
    expect(browser.refreshes).toBe(1);
    expect(never.state().status).toBe("signed-out");
  });
});

describe("several tabs", () => {
  it("never send the same refresh token twice", async () => {
    browser.signedIn();
    const tabs = Array.from({ length: 5 }, tab);
    await Promise.all(tabs.map((session) => session.start()));
    browser.valid.clear();
    const responses = await Promise.all(tabs.flatMap((session) => [get(session), get(session)]));
    expect(responses.every((response) => response.ok)).toBe(true);
    expect(browser.reused).toBe(false);
    expect(browser.refreshes).toBe(10); // each tab: once on opening, once when expired
  });

  it("would reuse a token without the shared lock (checks the test itself)", async () => {
    browser.signedIn();
    const tabs = Array.from({ length: 2 }, () =>
      new Session({ fetch: browser.fetch, locks: null, channel: null }));
    await Promise.all(tabs.map((session) => session.start()));
    expect(browser.reused).toBe(true);
  });

  it("sign out together", async () => {
    browser.signedIn();
    const [one, two] = [tab(), tab()];
    await Promise.all([one.start(), two.start()]);
    await one.signOut();
    expect(two.state()).toEqual({ status: "signed-out", reason: "left" });
  });

  it("follow a sign-in from another tab", async () => {
    const [one, two] = [tab(), tab()];
    await Promise.all([one.start(), two.start()]);
    await one.signIn("a@b.test", "secret");
    await expect.poll(() => two.state()).toEqual({ status: "signed-in", sessionId: "session-1" });
  });

  it("never repeat a request as somebody else", async () => {
    browser.signedIn("session-of-asha");
    const session = tab();
    await session.start();
    // Another tab signed in as Ravi, and this one did not hear about it.
    browser.valid.clear();
    browser.signedIn("session-of-ravi");
    browser.sent = [];
    await expect(get(session)).rejects.toMatchObject({ status: 401 });
    expect(browser.sent.filter((item) => item.url === "/api/projects")).toHaveLength(1);
    expect(session.state()).toEqual({ status: "signed-in", sessionId: "session-of-ravi" });
  });
});

describe("signing out", () => {
  it("stays signed in and says so when the server cannot be reached", async () => {
    browser.signedIn();
    let offline = false;
    const session = new Session({
      locks: null, channel: null,
      fetch: ((input: RequestInfo | URL, init?: RequestInit) => {
        if (offline) return Promise.reject(new TypeError("offline"));
        return browser.fetch(input, init);
      }) as typeof fetch,
    });
    await session.start();
    offline = true;
    await expect(session.signOut()).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    expect(session.state().status).toBe("signed-in");
  });
});
