"use client";

import { useState } from "react";

import { Pager, Table } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import type { RevisionRecord } from "@/modules/documents/api";
import { useRevision, useRevisions } from "@/modules/documents/hooks";
import { pathWords } from "@/modules/documents/wording";
import { formatDateTime } from "@/utils/format";

import { Content } from "./content";

export function DocumentRevisions({ documentId }: { documentId: string }) {
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState<number | null>(null);
  const query = useRevisions(documentId, page);
  const { data } = query;
  return (
    <Section title="Revisions" description="Every saved version of the content. Newest first.">
      {!data && query.isPending && <Loading />}
      {!data && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {data && (
        <Table caption="Revisions" rows={data.rows} rowKey={(row) => String(row.revision_no)} columns={[
          { header: "Revision", cell: (row) => <span className="font-semibold">{row.revision_no}</span> },
          {
            header: "Saved by", cell: (row) => (
              <>
                {row.created_by.full_name}
                <span className="block text-sm text-muted">{formatDateTime(row.created_at)}</span>
              </>
            ),
          },
          {
            header: "Changes", wide: true,
            cell: (row) => row.revision_no === 1 ? "First version" : row.change_count,
          },
          {
            header: "Action", align: "right", cell: (row) => (
              <Button look="quiet" aria-label={`View revision ${row.revision_no}`}
                onClick={() => setShown(row.revision_no)}>View</Button>
            ),
          },
        ]} />
      )}
      {data && <Pager {...data} onPage={setPage} />}
      {shown !== null && (
        <Dialog wide title={`Revision ${shown}`} onClose={() => setShown(null)}>
          <Revision documentId={documentId} revisionNo={shown} />
        </Dialog>
      )}
    </Section>
  );
}

function Revision({ documentId, revisionNo }: { documentId: string; revisionNo: number }) {
  const query = useRevision(documentId, revisionNo);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return <RevisionContent revision={query.data} />;
}

export function RevisionContent({ revision }: { revision: RevisionRecord }) {
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Saved by {revision.created_by.full_name}, {formatDateTime(revision.created_at)}
      </p>
      {revision.changes.length > 0 && (
        <section className="mb-5">
          <h3 className="mb-2 font-bold">What changed</h3>
          <ul className="divide-y divide-line rounded-md border border-line">
            {/* A removed row and a new one can have the same path. */}
            {revision.changes.map((change, index) => (
              <li key={index} className="px-3 py-2.5">
                <p className="mb-1 text-sm font-semibold break-words">{pathWords(change.path)}</p>
                <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">Before</dt>
                    <dd><Content value={change.before} /></dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-sm text-muted">After</dt>
                    <dd><Content value={change.after} /></dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3 className="mb-2 font-bold">Full content</h3>
        <div className="rounded-md border border-line px-3 py-2.5"><Content value={revision.snapshot} /></div>
      </section>
    </>
  );
}
