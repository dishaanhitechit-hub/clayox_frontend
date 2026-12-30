"use client";

import { useCompanyMutation, useCompanyQuery, useReloadRecord } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useProducts = (query: ListQuery & { category_id?: string }) => useCompanyQuery(
  "products", ["list", query], (id) => api.listProducts(id, query), { list: true },
);
export const useReloadProduct = (productId: string) =>
  useReloadRecord("products", productId, api.getProduct);
export const useCreateProduct = () => useCompanyMutation(api.createProduct, ["products"]);
export const useUpdateProduct = (productId: string) => useCompanyMutation(
  (id, body: Schemas["ProductUpdate"]) => api.updateProduct(id, productId, body), ["products"],
);
export const useSetProductActive = () => useCompanyMutation(
  (id, input: { productId: string; active: boolean }) =>
    api.setProductActive(id, input.productId, input.active), ["products"],
);

export const useCategories = (query: ListQuery) => useCompanyQuery(
  "products", ["categories", query], (id) => api.listCategories(id, query), { list: true },
);
export const useSaveCategory = () => useCompanyMutation(
  (id, { category, name, is_active }: {
    category?: api.Category; name: string; is_active: boolean;
  }) => category
    ? api.updateCategory(id, category.id, { name, is_active, row_version: category.row_version })
    : api.createCategory(id, { name }), ["products"],
);

export const useUnits = (query: ListQuery) => useCompanyQuery(
  "products", ["units", query], (id) => api.listUnits(id, query), { list: true },
);
export const useSaveUnit = () => useCompanyMutation(
  (id, { unit, code, name, is_active }: {
    unit?: api.Unit; code: string; name: string; is_active: boolean;
  }) => unit
    ? api.updateUnit(id, unit.id, { name, is_active, row_version: unit.row_version })
    : api.createUnit(id, { code, name }), ["products"],
);
