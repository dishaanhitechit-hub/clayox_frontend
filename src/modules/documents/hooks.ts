"use client";

import { DOCUMENT_AREAS, useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";

import * as api from "./api";

export const useDocuments = (query: api.DocumentFilter) => useCompanyQuery(
  "documents", ["list", query], (id) => api.listDocuments(id, query), { list: true },
);

export const useDocument = (documentId: string) =>
  useCompanyQuery("documents", ["one", documentId], (id) => api.getDocument(id, documentId));

export const useHistory = (documentId: string, page: number) => useCompanyQuery(
  "documents", ["history", documentId, page],
  (id) => api.listHistory(id, documentId, page), { list: true },
);

export const useRevisions = (documentId: string, page: number) => useCompanyQuery(
  "documents", ["revisions", documentId, page],
  (id) => api.listRevisions(id, documentId, page), { list: true },
);

export const useRevision = (documentId: string, revisionNo: number) => useCompanyQuery(
  "documents", ["revision", documentId, revisionNo],
  (id) => api.getRevision(id, documentId, revisionNo),
);

export const useAttachments = (documentId: string) => useCompanyQuery(
  "documents", ["attachments", documentId], (id) => api.listAttachments(id, documentId),
);

export const useAddAttachment = (documentId: string) => useCompanyMutation(
  (id, file: File) => api.addAttachment(id, documentId, file), DOCUMENT_AREAS,
);

export const useRemoveAttachment = (documentId: string) => useCompanyMutation(
  (id, attachmentId: string) => api.removeAttachment(id, documentId, attachmentId), DOCUMENT_AREAS,
);

export const useDownloadAttachment = (documentId: string) => useCompanyMutation(
  (id, attachmentId: string) => api.downloadAttachment(id, documentId, attachmentId), [],
);

export const useDocumentTypes = () =>
  useCompanyQuery("documents", ["types"], api.listDocumentTypes);

/** Only the types that somebody has to approve. */
export const useApprovalTypes = () => useCompanyQuery("documents", ["approval-types"],
  async (id) => (await api.listDocumentTypes(id)).filter((type) => type.needs_approval !== false));
