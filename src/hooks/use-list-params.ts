"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef } from "react";

import type { ListQuery } from "@/types/common";

export type StatusFilter = "active" | "inactive" | "all";
export const PAGE_SIZE = 25;

interface Change { page?: number; q?: string; status?: StatusFilter }

const NONE = [] as const;

/**
 * Page, search and filters live in the address, so Back and reload keep them.
 * filters: names of a list's own filters. Give a constant, not a new array.
 */
export function useListParams<Filter extends string = never>(filters: readonly Filter[] = NONE) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const page = Math.min(Math.max(1, Math.floor(Number(params.get("page"))) || 1), 100_000);
  const q = (params.get("q") ?? "").slice(0, 100);
  const given = params.get("status");
  const status: StatusFilter = given === "active" || given === "inactive" ? given : "all";

  // The address follows a moment later, so quick changes build on each other here.
  const latest = useRef(new URLSearchParams(params));
  useEffect(() => { latest.current = new URLSearchParams(params); }, [params]);

  const change = useCallback((next: Change & Partial<Record<Filter, string>>) => {
    const updated = new URLSearchParams(latest.current);
    // A new search or filter starts at its first page.
    if (next.page === undefined) updated.delete("page");
    for (const [name, value] of Object.entries<string | number | undefined>(next)) {
      const usual = name === "page" ? value === 1 : value === "" || value === "all";
      if (usual) updated.delete(name);
      else updated.set(name, String(value));
    }
    latest.current = updated;
    const text = updated.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  }, [pathname, router]);

  const query = useMemo<ListQuery>(() => ({
    page,
    page_size: PAGE_SIZE,
    ...(q && { q }),
    ...(status !== "all" && { is_active: status === "active" }),
  }), [page, q, status]);

  const extra = useMemo(
    () => Object.fromEntries(filters.map((name) => [name, params.get(name) ?? ""])) as
      Record<Filter, string>, [filters, params],
  );
  return { page, q, status, extra, query, change };
}
