import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useListParams } from "@/hooks/use-list-params";

const { replace, params } = vi.hoisted(() => ({
  replace: vi.fn(), params: new URLSearchParams("q=sand&page=3&state=DRAFT"),
}));
vi.mock("next/navigation", () => {
  const router = { replace };
  return { useRouter: () => router, usePathname: () => "/documents", useSearchParams: () => params };
});

const FILTERS = ["state", "project"] as const;

it("keeps both of two filters that change before the address does", () => {
  const { result } = renderHook(() => useListParams(FILTERS));
  expect(result.current.extra).toEqual({ state: "DRAFT", project: "" });
  act(() => {
    result.current.change({ project: "p1" });
    result.current.change({ state: "" });
  });
  // Also back to the first page, because the list is another one now.
  expect(replace).toHaveBeenLastCalledWith("/documents?q=sand&project=p1", { scroll: false });
});
