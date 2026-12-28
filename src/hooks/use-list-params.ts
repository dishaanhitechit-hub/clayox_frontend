"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import type { ListQuery } from "@/types/common";

export type StatusFilter = "active" | "inactive" | "all";
export const PAGE_SIZE = 25;

/** Page, search and status live in the address, so Back and reload keep them. */
export function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const page = Math.min(Math.max(1, Math.floor(Number(params.get("page"))) || 1), 100_000);
  const q = (params.get("q") ?? "").slice(0, 100);
  const given = params.get("status");
  const status: StatusFilter = given === "active" || given === "inactive" ? given : "all";

  const change = useCallback((next: { page?: number; q?: string; status?: StatusFilter }) => {
    const updated = new URLSearchParams(params);
    // A new search or filter starts at its first page.
    if (next.page === undefined) updated.delete("page");
    for (const [name, value] of Object.entries(next)) {
      const usual = name === "page" ? value === 1 : value === "" || value === "all";
      if (usual) updated.delete(name);
      else updated.set(name, String(value));
    }
    const text = updated.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  const query = useMemo<ListQuery>(() => ({
    page,
    page_size: PAGE_SIZE,
    ...(q && { q }),
    ...(status !== "all" && { is_active: status === "active" }),
  }), [page, q, status]);

  return { page, q, status, query, change };
}
