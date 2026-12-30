import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Schemas } from "@/types/common";

export interface Person { id: string; full_name: string }

type Whole<T> = Omit<T, "project" | "created_by"> & {
  project: Loaded<Schemas["DocumentProject"]>;
  created_by: Person;
};
export type DocumentRow = Whole<Loaded<Schemas["DocumentOutput"], "title" | "department_id">>;
export type DocumentRecord = Whole<Loaded<Schemas["DocumentDetail"], "title" | "department_id">>;

/** No actor: the system did it. */
export type TimelineEntry = Omit<Loaded<Schemas["TimelineEntry"], "remarks">, "actor"> & {
  actor: Person | null;
};
export type Revision = Omit<Loaded<Schemas["RevisionOutput"]>, "created_by"> & {
  created_by: Person;
};
export interface Change { path: string; before: unknown; after: unknown }
export type RevisionRecord = Revision & { snapshot: Record<string, unknown>; changes: Change[] };
export type Attachment = Omit<Loaded<Schemas["AttachmentOutput"]>, "uploaded_by"> & {
  uploaded_by: Person;
};

export interface DocumentFilter extends Omit<ListQuery, "is_active"> {
  doc_type?: string;
  status?: string;
  project_id?: string;
  mine?: boolean;
}

const inDocument = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { document_id: id } },
});
const paged = (companyId: string, id: string, number: number) => ({
  headers: inCompany(companyId), params: { path: { document_id: id }, query: { page: number } },
});
const inAttachment = (companyId: string, id: string, attachmentId: string) => ({
  headers: inCompany(companyId),
  params: { path: { document_id: id, attachment_id: attachmentId } },
});

export type DocumentType = Loaded<Schemas["DocumentTypeOutput"]>;

export const listDocumentTypes = (companyId: string) =>
  one<DocumentType[]>(api.GET("/api/documents/types", { headers: inCompany(companyId) }));

export const listDocuments = (companyId: string, query: DocumentFilter) =>
  page<DocumentRow>(api.GET("/api/documents", {
    headers: inCompany(companyId), params: { query },
  }));

export const getDocument = (companyId: string, id: string) =>
  one<DocumentRecord>(api.GET("/api/documents/{document_id}", inDocument(companyId, id)));

/** Oldest first. */
export const listHistory = (companyId: string, id: string, number: number) =>
  page<TimelineEntry>(
    api.GET("/api/documents/{document_id}/history", paged(companyId, id, number)),
  );

/** Newest first. */
export const listRevisions = (companyId: string, id: string, number: number) =>
  page<Revision>(
    api.GET("/api/documents/{document_id}/revisions", paged(companyId, id, number)),
  );

export const getRevision = (companyId: string, id: string, revisionNo: number) =>
  one<RevisionRecord>(api.GET("/api/documents/{document_id}/revisions/{revision_no}", {
    headers: inCompany(companyId),
    params: { path: { document_id: id, revision_no: revisionNo } },
  }));

/** Not paged by the API. */
export const listAttachments = (companyId: string, id: string) =>
  one<Attachment[]>(api.GET("/api/documents/{document_id}/attachments", inDocument(companyId, id)));

export const addAttachment = (companyId: string, id: string, file: File) =>
  one<Attachment>(api.POST("/api/documents/{document_id}/attachments", {
    ...inDocument(companyId, id),
    body: { file: file as unknown as string }, // the contract's word for a file is "string"
    bodySerializer: () => {
      const form = new FormData();
      form.set("file", file);
      return form;
    },
  }));

export const removeAttachment = (companyId: string, id: string, attachmentId: string) =>
  one<unknown>(api.DELETE("/api/documents/{document_id}/attachments/{attachment_id}",
    inAttachment(companyId, id, attachmentId)));

export async function downloadAttachment(
  companyId: string, id: string, attachmentId: string,
): Promise<Blob> {
  const { data } = await api.GET("/api/documents/{document_id}/attachments/{attachment_id}", {
    ...inAttachment(companyId, id, attachmentId), parseAs: "blob",
  });
  return data as unknown as Blob;
}
