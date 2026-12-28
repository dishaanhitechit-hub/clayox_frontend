import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { describe, expect, it } from "vitest";

import { useTokenFromAddress } from "@/modules/authentication/hooks";
import { safePath } from "@/utils/safe-path";

describe("the token of a password link", () => {
  it("is read once and removed from the address and history", () => {
    window.history.replaceState(null, "", "/set-password#token=abc_-1");
    const entries = window.history.length;
    const { result } = renderHook(useTokenFromAddress, { wrapper: StrictMode });
    expect(result.current).toBe("abc_-1");
    expect(window.location.href).toBe("http://localhost:3000/set-password");
    expect(window.history.length).toBe(entries);
  });

  it("is null when the link is not complete", () => {
    window.history.replaceState(null, "", "/set-password");
    expect(renderHook(useTokenFromAddress).result.current).toBeNull();
  });

  it("changes when a second link is opened in the same page", () => {
    window.history.replaceState(null, "", "/set-password#token=one");
    const { result } = renderHook(useTokenFromAddress);
    act(() => {
      window.history.replaceState(null, "", "/set-password#token=two");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(result.current).toBe("two");
    expect(window.location.hash).toBe("");
  });
});

describe("where to go after sign-in", () => {
  it("allows pages of this app", () => {
    expect(safePath("/users?q=a&page=2")).toBe("/users?q=a&page=2");
  });
  it.each([
    null, "", "users", "https://evil.example", "//evil.example", "/\\evil.example",
    "/.//evil.example", "/\t/evil.example", "javascript:alert(1)",
  ])("refuses %j", (value) => {
    expect(safePath(value)).toBe("/");
  });
});
