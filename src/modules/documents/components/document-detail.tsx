"use client";

import Link from "next/link";

import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { DepartmentName } from "@/modules/departments/components/department-name";
import { useDocument } from "@/modules/documents/hooks";
import { formatAmount, formatDateTime } from "@/utils/format";

import { DocumentFiles } from "./document-files";
import { DocumentHistory } from "./document-history";
import { DocumentRevisions } from "./document-revisions";
import { DocumentStatus } from "./document-status";

/**
 * What every type of document has in common. Changing the content, submitting
 * and approving belong to the module of the type, which has its own API.
 */
export function DocumentDetail({ documentId }: { documentId: string }) {
  const query = useDocument(documentId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const document = query.data;
  return (
    <>
      <PageHeader title={document.doc_number} badge={<DocumentStatus status={document.status} />}
        description={[document.doc_type_label, document.title].filter(Boolean).join(" · ")} />
      <Section>
        <Details items={[
          ["Project", (
            <Link key="project" href={`/projects/${document.project.id}`} className="text-brand hover:underline">
              {document.project.name}
            </Link>
          )],
          ["Department", <DepartmentName key="department" id={document.department_id} />],
          ["Amount", formatAmount(document.amount, document.currency)],
          ["Created by", document.created_by.full_name],
          ["Created", formatDateTime(document.created_at)],
          ["Last change", formatDateTime(document.updated_at)],
        ]} />
      </Section>
      {/* The API says what this person may do with this document now. */}
      <DocumentFiles documentId={documentId}
        canEdit={document.available_actions.includes("edit")} />
      <DocumentRevisions documentId={documentId} />
      <DocumentHistory documentId={documentId} />
    </>
  );
}
