import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export type Product = Loaded<Schemas["ProductOutput"], "description" | "specifications" | "hsn_code">;
export type Category = Loaded<Schemas["CategoryOutput"]>;
export type Unit = Loaded<Schemas["UnitOutput"]>;
export type ProductOption = Option & { product?: Product };

const inProduct = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { product_id: id } },
});

export const listProducts = (companyId: string, query: ListQuery & { category_id?: string }) =>
  page<Product>(api.GET("/api/products", { headers: inCompany(companyId), params: { query } }));

export const getProduct = (companyId: string, id: string) =>
  one<Product>(api.GET("/api/products/{product_id}", inProduct(companyId, id)));

export const createProduct = (companyId: string, body: Schemas["ProductCreate"]) =>
  one<Product>(api.POST("/api/products", { headers: inCompany(companyId), body }));

export const updateProduct = (companyId: string, id: string, body: Schemas["ProductUpdate"]) =>
  one<Product>(api.PUT("/api/products/{product_id}", { ...inProduct(companyId, id), body }));

export const setProductActive = (companyId: string, id: string, active: boolean) =>
  one<Product>(active
    ? api.POST("/api/products/{product_id}/activate", inProduct(companyId, id))
    : api.POST("/api/products/{product_id}/deactivate", inProduct(companyId, id)));

export const listCategories = (companyId: string, query: ListQuery) =>
  page<Category>(
    api.GET("/api/products/categories", { headers: inCompany(companyId), params: { query } }),
  );

export const createCategory = (companyId: string, body: Schemas["CategoryCreate"]) =>
  one<Category>(api.POST("/api/products/categories", { headers: inCompany(companyId), body }));

export const updateCategory = (companyId: string, id: string, body: Schemas["CategoryUpdate"]) =>
  one<Category>(api.PUT("/api/products/categories/{category_id}", {
    headers: inCompany(companyId), params: { path: { category_id: id } }, body,
  }));

export const listUnits = (companyId: string, query: ListQuery) =>
  page<Unit>(api.GET("/api/products/units", { headers: inCompany(companyId), params: { query } }));

export const createUnit = (companyId: string, body: Schemas["UnitCreate"]) =>
  one<Unit>(api.POST("/api/products/units", { headers: inCompany(companyId), body }));

export const updateUnit = (companyId: string, id: string, body: Schemas["UnitUpdate"]) =>
  one<Unit>(api.PUT("/api/products/units/{unit_id}", {
    headers: inCompany(companyId), params: { path: { unit_id: id } }, body,
  }));

const active = (q: string) => ({ q: q || undefined, is_active: true });

export async function productOptions(companyId: string, q: string): Promise<ProductOption[]> {
  const { rows } = await listProducts(companyId, active(q));
  return rows.map((product) => (
    { value: product.id, label: product.name, hint: product.code, product }));
}

export async function categoryOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listCategories(companyId, active(q));
  return rows.map((row) => ({ value: row.id, label: row.name }));
}

export async function unitOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listUnits(companyId, active(q));
  return rows.map((row) => ({ value: row.id, label: row.code, hint: row.name }));
}
