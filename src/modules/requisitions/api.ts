import type { DocumentRecord, DocumentRow } from "@/modules/documents/api";
import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface CostCentreRef { id: string; code: string; name: string }
export interface Requisition {
  document: DocumentRow;
  requisition_date: string;
  required_date: string | null;
  priority: Priority;
  purpose: string | null;
  cost_centre: CostCentreRef | null;
}
export type ConvertibleItem = Loaded<Schemas["ConvertibleItem"], "description" | "specification">;
export type RequisitionItem = Loaded<Schemas["RequisitionItemOutput"], "description" | "specification">;
export interface RequisitionRecord extends Requisition {
  document: DocumentRecord;
  remarks: string | null;
  subtotal: string;
  tax_amount: string;
  total: string;
  items: RequisitionItem[];
}

export type RequisitionFilter = Omit<ListQuery, "is_active"> & {
  status?: string; project_id?: string; priority?: Priority; mine?: boolean; convertible?: boolean;
};

const inRequisition = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { requisition_id: id } },
});

export const listRequisitions = (companyId: string, query: RequisitionFilter) =>
  page<Requisition>(
    api.GET("/api/requisitions", { headers: inCompany(companyId), params: { query } }),
  );

export const getRequisition = (companyId: string, id: string) =>
  one<RequisitionRecord>(
    api.GET("/api/requisitions/{requisition_id}", inRequisition(companyId, id)),
  );

/** key: one per form, and the same one when sending again. */
export const createRequisition = (
  companyId: string, key: string, body: Schemas["RequisitionCreate"],
) => one<RequisitionRecord>(api.POST("/api/requisitions", {
  headers: { ...inCompany(companyId), "Idempotency-Key": key }, body,
}));

export const updateRequisition = (
  companyId: string, id: string, body: Schemas["RequisitionUpdate"],
) => one<RequisitionRecord>(
  api.PUT("/api/requisitions/{requisition_id}", { ...inRequisition(companyId, id), body }),
);

export type RequisitionAction = "submit" | "resubmit" | "cancel";

export function actOnRequisition(companyId: string, id: string, input: {
  action: RequisitionAction; row_version: number; remarks: string;
}) {
  const place = inRequisition(companyId, id);
  const { action, row_version, remarks } = input;
  return one<RequisitionRecord>(
    action === "cancel"
      ? api.POST("/api/requisitions/{requisition_id}/cancel",
        { ...place, body: { row_version, remarks } })
      : action === "submit"
        ? api.POST("/api/requisitions/{requisition_id}/submit", { ...place, body: { row_version } })
        : api.POST("/api/requisitions/{requisition_id}/resubmit",
          { ...place, body: { row_version } }),
  );
}

/** Lines that can still be ordered. */
export const listConvertibleItems = (companyId: string, id: string) =>
  one<ConvertibleItem[]>(api.GET("/api/requisitions/{requisition_id}/convertible-items",
    inRequisition(companyId, id)));

export type RequisitionOption = Option & { projectId?: string };

export async function convertibleOptions(
  companyId: string, projectId: string | null, q: string,
): Promise<RequisitionOption[]> {
  const { rows } = await listRequisitions(companyId, {
    q: q || undefined, convertible: true, ...(projectId && { project_id: projectId }),
  });
  return rows.map(({ document }) => ({
    value: document.id, label: document.doc_number, projectId: document.project.id,
    hint: [document.project.name, document.title].filter(Boolean).join(" · "),
  }));
}
