"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/button";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { ApprovalHistory } from "@/modules/approvals/components/approval-history";
import { ApprovalPanel } from "@/modules/approvals/components/approval-panel";
import { DepartmentName } from "@/modules/departments/components/department-name";
import type { DocumentRecord } from "@/modules/documents/api";
import { useDocument } from "@/modules/documents/hooks";
import { documentHref, isAboutStock } from "@/modules/documents/wording";
import { formatAmount, formatDateTime } from "@/utils/format";

import { DocumentFiles } from "./document-files";
import { DocumentHistory } from "./document-history";
import { DocumentRevisions } from "./document-revisions";
import { DocumentStatus } from "./document-status";

/** The general page: what every type of document has in common. */
export function DocumentDetail({ documentId }: { documentId: string }) {
  const query = useDocument(documentId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const document = query.data;
  const own = documentHref(document.doc_type, documentId);
  return (
    <DocumentPage document={document}
      actions={!own.startsWith("/documents/") && (
        <ButtonLink href={own} look="primary">Open the full page</ButtonLink>
      )} />
  );
}

/**
 * The frame around every document. A type adds its own details, its items
 * (children) and its actions.
 */
export function DocumentPage({ document, details = [], actions, children, more }: {
  document: DocumentRecord;
  details?: [label: string, value: ReactNode][];
  actions?: ReactNode;
  children?: ReactNode;
  /** Folded parts, for what few people need. */
  more?: ReactNode;
}) {
  return (
    <>
      <PageHeader title={document.doc_number} badge={<DocumentStatus status={document.status} />}
        description={[document.doc_type_label, document.title].filter(Boolean).join(" · ")}
        actions={actions} />
      <ApprovalPanel document={document} />
      <Section>
        <Details items={[
          ["Project", (
            <Link key="project" href={`/projects/${document.project.id}`} className="underline decoration-field underline-offset-4 hover:decoration-ink">
              {document.project.name}
            </Link>
          )],
          ["Department", document.department_id
            && <DepartmentName key="department" id={document.department_id} />],
          ["Amount", !isAboutStock(document.doc_type)
            && formatAmount(document.amount, document.currency)],
          ...details,
          ["Created", `${document.created_by.full_name}, ${formatDateTime(document.created_at)}`],
        ]} />
      </Section>
      {children}
      {/* The API says what this person may do with this document now. */}
      <DocumentFiles documentId={document.id} canEdit={document.available_actions.includes("edit")} />
      {!isAboutStock(document.doc_type) && <ApprovalHistory documentId={document.id} />}
      {more}
      <DocumentRevisions documentId={document.id} />
      <DocumentHistory documentId={document.id} />
    </>
  );
}
