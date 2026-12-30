import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Schemas } from "@/types/common";

export type Supplier = Loaded<Schemas["SupplierOutput"], "gstin" | "pan" | "state_code" | "address"
  | "contact_person" | "email" | "phone" | "payment_terms" | "bank_account_masked">;
export type BankDetails = Loaded<Schemas["BankDetailsOutput"], "branch">;

const inSupplier = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { supplier_id: id } },
});

export const listSuppliers = (companyId: string, query: ListQuery) =>
  page<Supplier>(api.GET("/api/suppliers", { headers: inCompany(companyId), params: { query } }));

export const getSupplier = (companyId: string, id: string) =>
  one<Supplier>(api.GET("/api/suppliers/{supplier_id}", inSupplier(companyId, id)));

export const createSupplier = (companyId: string, body: Schemas["SupplierCreate"]) =>
  one<Supplier>(api.POST("/api/suppliers", { headers: inCompany(companyId), body }));

export const updateSupplier = (companyId: string, id: string, body: Schemas["SupplierUpdate"]) =>
  one<Supplier>(api.PUT("/api/suppliers/{supplier_id}", { ...inSupplier(companyId, id), body }));

export const setSupplierActive = (companyId: string, id: string, active: boolean) =>
  one<Supplier>(active
    ? api.POST("/api/suppliers/{supplier_id}/activate", inSupplier(companyId, id))
    : api.POST("/api/suppliers/{supplier_id}/deactivate", inSupplier(companyId, id)));

/**
 * The full account number. Every call is written to the audit log, so call it only when the
 * person asks. Never put the answer in the query cache or in browser storage.
 */
export const viewBankDetails = (companyId: string, id: string) =>
  one<BankDetails>(api.GET("/api/suppliers/{supplier_id}/bank-details", {
    ...inSupplier(companyId, id), cache: "no-store",
  }));

export const saveBankDetails = (companyId: string, id: string, body: Schemas["BankDetailsInput"]) =>
  one<BankDetails>(api.PUT("/api/suppliers/{supplier_id}/bank-details", {
    ...inSupplier(companyId, id), cache: "no-store", body,
  }));
