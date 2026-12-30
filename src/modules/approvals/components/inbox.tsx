"use client";

import Link from "next/link";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useMe } from "@/contexts/auth-context";
import { useCompanyState } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import type { ApprovalDocument } from "@/modules/approvals/api";
import { useInbox } from "@/modules/approvals/hooks";
import { documentHref } from "@/modules/documents/wording";
import { formatAmount, formatDateTime } from "@/utils/format";

export function Inbox() {
  const me = useMe();
  const { company } = useCompanyState();
  const params = useListParams();
  const query = useInbox(params.page);
  const several = me.companies.length > 1;
  const companyName = (id: string) => me.companies.find((item) => item.id === id)?.name ?? "—";
  return (
    <>
      <PageHeader title="Approvals"
        description={several ? "What waits for you, from all your companies." : "What waits for you."}
        actions={company && <ButtonLink href="/approvals/cover">Cover while away</ButtonLink>} />
      <DataTable query={query} params={params} withStatus={false} caption="Waiting for you"
        rowKey={(task) => task.id}
        empty={<EmptyState title="Nothing is waiting for you">
          Documents that need your approval or your answer show up here.
        </EmptyState>}
        columns={[
          {
            header: "Document", cell: ({ document }) => (
              <>
                <DocumentLink document={document} />
                <span className="block text-sm break-words text-muted">
                  {[document.doc_type_label, document.title].filter(Boolean).join(" · ")}
                </span>
                {several && (
                  <span className="block text-sm text-muted">{companyName(document.company_id)}</span>
                )}
              </>
            ),
          },
          { header: "Project", wide: true, cell: ({ document }) => document.project.name },
          { header: "Requester", wide: true, cell: (task) => task.requester.full_name },
          {
            header: "Amount", wide: true, align: "right", cell: ({ document }) => (
              <span className="tabular-nums">
                {document.amount === null ? "—" : formatAmount(document.amount, document.currency)}
              </span>
            ),
          },
          {
            header: "Waiting", wide: true, cell: (task) => (
              <span className="text-sm">
                Since {formatDateTime(task.assigned_at)}
                {task.due_at && <span className="block text-muted">Due {formatDateTime(task.due_at)}</span>}
              </span>
            ),
          },
          {
            header: "To do", align: "right", cell: (task) =>
              task.available_actions.includes("clarification-reply")
                ? <Badge tone="warn">Answer</Badge> : <Badge tone="brand">Decide</Badge>,
          },
        ]} />
    </>
  );
}

/** Deciding happens on the document's page, after reading it. */
function DocumentLink({ document }: { document: ApprovalDocument }) {
  const me = useMe();
  const { company, choose } = useCompanyState();
  const own = me.companies.find((item) => item.id === document.company_id);
  return (
    <Link href={documentHref(document.doc_type, document.id)}
      // The page belongs to the document's company, so that one becomes the current one.
      onClick={() => { if (own && own.id !== company?.id) choose(own); }}
      className="font-semibold break-words text-brand hover:underline">
      {document.doc_number}
    </Link>
  );
}
