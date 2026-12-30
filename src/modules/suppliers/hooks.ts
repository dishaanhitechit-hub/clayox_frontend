"use client";

import { useCompanyMutation, useCompanyQuery, useReloadRecord } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useSuppliers = (query: ListQuery) => useCompanyQuery(
  "suppliers", ["list", query], (id) => api.listSuppliers(id, query), { list: true },
);
export const useSupplier = (supplierId: string) =>
  useCompanyQuery("suppliers", ["one", supplierId], (id) => api.getSupplier(id, supplierId));
export const useReloadSupplier = (supplierId: string) =>
  useReloadRecord("suppliers", supplierId, api.getSupplier);
export const useCreateSupplier = () => useCompanyMutation(api.createSupplier, ["suppliers"]);
export const useUpdateSupplier = (supplierId: string) => useCompanyMutation(
  (id, body: Schemas["SupplierUpdate"]) => api.updateSupplier(id, supplierId, body),
  ["suppliers"],
);
export const useSetSupplierActive = (supplierId: string) => useCompanyMutation(
  (id, active: boolean) => api.setSupplierActive(id, supplierId, active), ["suppliers"],
);
