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
import { documentHref } from "@/modules/documents/wording";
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
export function DocumentPage({ document, details = [], actions, children }: {
  document: DocumentRecord;
  details?: [label: string, value: ReactNode][];
  actions?: ReactNode;
  children?: ReactNode;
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
            <Link key="project" href={`/projects/${document.project.id}`} className="text-brand hover:underline">
              {document.project.name}
            </Link>
          )],
          ["Department", <DepartmentName key="department" id={document.department_id} />],
          ["Amount", formatAmount(document.amount, document.currency)],
          ...details,
          ["Created by", document.created_by.full_name],
          ["Created", formatDateTime(document.created_at)],
          ["Last change", formatDateTime(document.updated_at)],
        ]} />
      </Section>
      {children}
      {/* The API says what this person may do with this document now. */}
      <DocumentFiles documentId={document.id} canEdit={document.available_actions.includes("edit")} />
      <ApprovalHistory documentId={document.id} />
      <DocumentRevisions documentId={document.id} />
      <DocumentHistory documentId={document.id} />
    </>
  );
}
