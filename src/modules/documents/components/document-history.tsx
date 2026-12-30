"use client";

import { useState } from "react";

import { Pager } from "@/components/data-table";
import { Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import type { TimelineEntry } from "@/modules/documents/api";
import { useHistory } from "@/modules/documents/hooks";
import { formatDateTime, plural } from "@/utils/format";

export function DocumentHistory({ documentId }: { documentId: string }) {
  const [page, setPage] = useState(1);
  const query = useHistory(documentId, page);
  const { data } = query;
  return (
    <Section title="History" description="Oldest first.">
      {!data && query.isPending && <Loading />}
      {!data && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {data && (
        <ol className="px-4 py-4 sm:px-5" aria-busy={query.isPlaceholderData}>
          {data.rows.map((entry) => <Entry key={entry.id} entry={entry} />)}
        </ol>
      )}
      {data && <Pager {...data} onPage={setPage} />}
    </Section>
  );
}

function Entry({ entry }: { entry: TimelineEntry }) {
  const extra = detail(entry.details);
  return (
    <li className="relative border-l border-line pb-5 pl-5 last:border-transparent last:pb-0">
      <span className="absolute top-1.5 -left-1.25 size-2.5 rounded-full bg-brand" aria-hidden />
      <p className="break-words">
        <span className="font-semibold">{entry.label}</span>
        {extra && <span> · {extra}</span>}
      </p>
      <p className="text-sm text-muted">
        {entry.actor?.full_name ?? "System"} · {formatDateTime(entry.occurred_at)} · revision{" "}
        {entry.revision_no}
      </p>
      {entry.remarks && (
        <p className="mt-1.5 rounded-md bg-canvas px-3 py-2 break-words whitespace-pre-line">
          {entry.remarks}
        </p>
      )}
    </li>
  );
}

/** Details differ per event; these two mean something to a reader. */
function detail(details: Record<string, unknown>): string | null {
  if (typeof details.file_name === "string") return details.file_name;
  if (typeof details.change_count === "number") return plural(details.change_count, "change");
  return null;
}
