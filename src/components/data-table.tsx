"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ErrorState, Loading } from "@/components/ui/states";
import { useDebounced } from "@/hooks/use-debounced";
import type { StatusFilter } from "@/hooks/use-list-params";
import { cx } from "@/lib/cx";
import type { Page } from "@/types/common";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Left out on phones. Say the important part in the first column instead. */
  wide?: boolean;
  align?: "right";
}

export function Table<T>({ caption, rows, columns, rowKey }: {
  caption: string; rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string;
}) {
  const look = (column: Column<T>) =>
    cx("px-4 sm:px-5", column.wide && "hidden md:table-cell", column.align === "right" && "text-right");
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-sm text-muted">
            {columns.map((column) => (
              <th key={column.header} scope="col" className={cx("py-2.5 font-medium", look(column))}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-0 hover:bg-canvas/70">
              {columns.map((column) => (
                <td key={column.header} className={cx("py-3 align-middle", look(column))}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface ListParams {
  page: number;
  q: string;
  status: StatusFilter;
  change: (next: { page?: number; q?: string; status?: StatusFilter }) => void;
}

/** A searchable list with server-side paging, and its loading, empty and error states. */
export function DataTable<T>({ query, params, searchLabel, withStatus = true, filters, filtered = false, empty,
  ...table }: {
  query: UseQueryResult<Page<T>>;
  params: ListParams;
  /** Left out when the API cannot search this list. */
  searchLabel?: string;
  withStatus?: boolean;
  /** The list's own filters, and whether any of them is in use. */
  filters?: ReactNode;
  filtered?: boolean;
  empty: ReactNode;
  caption: string;
  columns: Column<T>[];
  rowKey: (row: T) => string;
}) {
  const { data } = query;
  const narrowed = filtered || params.q !== "" || params.status !== "all";
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // For example after the only row of the last page was deleted.
  const tooFar = data !== undefined && !query.isPlaceholderData && params.page > lastPage;
  const { change } = params;
  useEffect(() => { if (tooFar) change({ page: lastPage }); }, [tooFar, lastPage, change]);

  return (
    <section className="rounded-lg border border-line bg-surface">
      {(searchLabel || withStatus || filters) && (
      <div className="flex flex-wrap gap-3 border-b border-line p-3 sm:px-5">
        {searchLabel && (
          <SearchBox label={searchLabel} value={params.q} onChange={(q) => change({ q })} />
        )}
        {withStatus && (
          <select aria-label="Status" value={params.status}
            onChange={(event) => change({ status: event.target.value as StatusFilter })}
            className="min-h-10 rounded-md border border-field bg-surface px-3 text-sm">
            <option value="all">Active and inactive</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        )}
        {filters}
      </div>
      )}
      {!data && query.isPending && <Loading />}
      {!data && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {data && data.rows.length === 0 && (
        narrowed
          ? <p className="px-4 py-12 text-center text-muted">Nothing matches this search.</p>
          : empty
      )}
      {data && data.rows.length > 0 && (
        <div aria-busy={query.isPlaceholderData}
          className={cx(query.isPlaceholderData && "opacity-60 transition-opacity delay-200")}>
          <Table rows={data.rows} {...table} />
        </div>
      )}
      {data && data.total > 0 && (
        <Pager {...data} onPage={(page) => change({ page })} />
      )}
    </section>
  );
}

export function Pager({ page, total, pageSize, onPage }: {
  page: number; total: number; pageSize: number; onPage: (page: number) => void;
}) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-sm text-muted sm:px-5">
      <p aria-live="polite">{first}–{Math.min(page * pageSize, total)} of {total}</p>
      {lastPage > 1 && (
        <div className="flex gap-2">
          <Button disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"
            icon={<ChevronLeft className="size-4" aria-hidden />} />
          <Button disabled={page >= lastPage} onClick={() => onPage(page + 1)} aria-label="Next page"
            icon={<ChevronRight className="size-4" aria-hidden />} />
        </div>
      )}
    </nav>
  );
}

function SearchBox({ label, value, onChange }: {
  label: string; value: string; onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const settled = useDebounced(text.trim());
  const [applied, setApplied] = useState(value);

  // The address changed without typing here, for example with the Back button.
  if (value !== applied) {
    setApplied(value);
    if (value !== text.trim()) setText(value);
  }
  useEffect(() => {
    if (settled === text.trim() && settled !== value) onChange(settled);
    // Only typing starts a search, not a new onChange or value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  return (
    <label className="relative min-w-0 grow sm:max-w-xs">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted" aria-hidden />
      <input type="search" value={text} maxLength={100} placeholder={label}
        onChange={(event) => setText(event.target.value)}
        className="min-h-10 w-full rounded-md border border-field bg-surface pr-3 pl-9 text-sm placeholder:text-muted" />
    </label>
  );
}
