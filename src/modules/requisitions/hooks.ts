"use client";

import {
  DOCUMENT_AREAS, useCompanyMutation, useCompanyQuery, useReloadRecord,
} from "@/hooks/use-company-data";
import type { Schemas } from "@/types/common";

import * as api from "./api";

export const useRequisitions = (query: api.RequisitionFilter) => useCompanyQuery(
  "requisitions", ["list", query], (id) => api.listRequisitions(id, query), { list: true },
);
export const useRequisition = (requisitionId: string) => useCompanyQuery(
  "requisitions", ["one", requisitionId], (id) => api.getRequisition(id, requisitionId),
);
export const useReloadRequisition = (requisitionId: string) =>
  useReloadRecord("requisitions", requisitionId, api.getRequisition);
export const useCreateRequisition = () => useCompanyMutation(
  (id, { key, body }: { key: string; body: Schemas["RequisitionCreate"] }) =>
    api.createRequisition(id, key, body), DOCUMENT_AREAS,
);
export const useUpdateRequisition = (requisitionId: string) => useCompanyMutation(
  (id, body: Schemas["RequisitionUpdate"]) => api.updateRequisition(id, requisitionId, body),
  DOCUMENT_AREAS,
);
export const useActOnRequisition = (requisitionId: string) => useCompanyMutation(
  (id, input: Parameters<typeof api.actOnRequisition>[2]) =>
    api.actOnRequisition(id, requisitionId, input), DOCUMENT_AREAS,
);
