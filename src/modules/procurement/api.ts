import { api, inCompany, one } from "@/services/api";
import type { Loaded, Schemas } from "@/types/common";

export type StatusTotal = Loaded<Schemas["StatusTotal"]>;
export interface Overview {
  currency: string;
  requisitions: StatusTotal[];
  purchase_orders: StatusTotal[];
  requisitions_to_order: number;
  orders_to_issue: number;
}
export type TracedDocument = Omit<Loaded<Schemas["TracedDocument"]>, "project">;
/** No document: this person may not see that order. */
export interface TracedOrder {
  document: TracedDocument | null;
  held_quantity: string;
  order_quantity: string;
  released: boolean;
}
export type TracedItem = Omit<Loaded<Schemas["TracedItem"]>, "orders"> & { orders: TracedOrder[] };
export interface TracedRequisition { document: TracedDocument; items: TracedItem[] }

export const getOverview = (companyId: string, projectId: string) =>
  one<Overview>(api.GET("/api/procurement/dashboard", {
    headers: inCompany(companyId),
    params: { query: projectId ? { project_id: projectId } : {} },
  }));

export const getTrace = (companyId: string, documentId: string) =>
  one<TracedRequisition[]>(api.GET("/api/procurement/traceability/{document_id}", {
    headers: inCompany(companyId), params: { path: { document_id: documentId } },
  }));
