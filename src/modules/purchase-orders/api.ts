import type { DocumentRecord, DocumentRow } from "@/modules/documents/api";
import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export interface SupplierRef { id: string; code: string; name: string; gstin: string | null }
export interface Order {
  document: DocumentRow;
  supplier: SupplierRef;
  order_date: string;
  expected_delivery: string | null;
  /** The revision the supplier has. Null: never issued. */
  issued_revision_no: number | null;
  issued_at: string | null;
}
export type OrderItem = Loaded<Schemas["OrderItemOutput"],
  "description" | "specification" | "issued_quantity">;
export interface OrderRecord extends Order {
  document: DocumentRecord;
  supplier_state: string;
  place_of_supply: string;
  payment_terms: string | null;
  delivery_terms: string | null;
  delivery_address: string | null;
  remarks: string | null;
  taxable: string;
  cgst: string;
  sgst: string;
  igst: string;
  total: string;
  items: OrderItem[];
}

export type OrderFilter = Omit<ListQuery, "is_active"> & {
  status?: string; project_id?: string; mine?: boolean;
};

const inOrder = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { order_id: id } },
});

export const listOrders = (companyId: string, query: OrderFilter) => page<Order>(
  api.GET("/api/purchase-orders", { headers: inCompany(companyId), params: { query } }),
);

export const getOrder = (companyId: string, id: string) =>
  one<OrderRecord>(api.GET("/api/purchase-orders/{order_id}", inOrder(companyId, id)));

/** key: one per form, and the same one when sending again. */
export const createOrder = (companyId: string, key: string, body: Schemas["OrderCreate"]) =>
  one<OrderRecord>(api.POST("/api/purchase-orders/from-requisition", {
    headers: { ...inCompany(companyId), "Idempotency-Key": key }, body,
  }));

export const updateOrder = (companyId: string, id: string, body: Schemas["OrderUpdate"]) =>
  one<OrderRecord>(api.PUT("/api/purchase-orders/{order_id}", { ...inOrder(companyId, id), body }));

export type OrderAction = "submit" | "resubmit" | "issue" | "revise" | "cancel";

export function actOnOrder(companyId: string, id: string, input: {
  action: OrderAction; row_version: number; remarks: string;
}) {
  const place = inOrder(companyId, id);
  const { row_version, remarks } = input;
  const calls = {
    submit: () => api.POST("/api/purchase-orders/{order_id}/submit", { ...place, body: { row_version } }),
    resubmit: () => api.POST("/api/purchase-orders/{order_id}/resubmit", { ...place, body: { row_version } }),
    issue: () => api.POST("/api/purchase-orders/{order_id}/issue", { ...place, body: { row_version } }),
    revise: () => api.POST("/api/purchase-orders/{order_id}/revise", { ...place, body: { row_version, remarks } }),
    cancel: () => api.POST("/api/purchase-orders/{order_id}/cancel", { ...place, body: { row_version, remarks } }),
  };
  return one<OrderRecord>(calls[input.action]());
}

export type SupplierOption = Option & { paymentTerms?: string | null };

/** Active suppliers. Needs only the right to create orders, in any project. */
export async function supplierOptions(companyId: string, q: string): Promise<SupplierOption[]> {
  const { rows } = await page<Loaded<Schemas["SupplierChoice"], "gstin" | "state_code" | "payment_terms">>(
    api.GET("/api/purchase-orders/suppliers", {
      headers: inCompany(companyId), params: { query: { q: q || undefined } },
    }),
  );
  return rows.map((row) => ({
    value: row.id, label: row.name, hint: row.code, paymentTerms: row.payment_terms,
  }));
}
