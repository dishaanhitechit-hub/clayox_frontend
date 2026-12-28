import type { User, UserCreated } from "@/modules/users/api";
import { api, one, page } from "@/services/api";
import type { ListQuery, Loaded, Schemas } from "@/types/common";

export type Company = Loaded<Schemas["CompanyOutput"],
  "gstin" | "pan" | "address" | "email" | "phone">;
export type CompanySettings = Loaded<Schemas["CompanySettings"]>;

const inPath = (id: string) => ({ params: { path: { company_id: id } } });

export const listCompanies = (query: ListQuery) =>
  page<Company>(api.GET("/api/companies", { params: { query } }));

export const getCompany = (id: string) =>
  one<Company>(api.GET("/api/companies/{company_id}", inPath(id)));

export const createCompany = (body: Schemas["CompanyCreate"]) =>
  one<Company>(api.POST("/api/companies", { body }));

export const updateCompany = (id: string, body: Schemas["CompanyUpdate"]) =>
  one<Company>(api.PUT("/api/companies/{company_id}", { ...inPath(id), body }));

export const setCompanyActive = (id: string, active: boolean) =>
  one<Company>(active
    ? api.POST("/api/companies/{company_id}/activate", inPath(id))
    : api.POST("/api/companies/{company_id}/deactivate", inPath(id)));

export const getSettings = (id: string) =>
  one<CompanySettings>(api.GET("/api/companies/{company_id}/settings", inPath(id)));

export const updateSettings = (id: string, body: Schemas["CompanySettings"]) =>
  one<CompanySettings>(api.PUT("/api/companies/{company_id}/settings", { ...inPath(id), body }));

export const listAdmins = (id: string) =>
  one<User[]>(api.GET("/api/companies/{company_id}/admins", inPath(id)));

export const addAdmin = (id: string, body: Schemas["AdminCreate"]) =>
  one<UserCreated>(api.POST("/api/companies/{company_id}/admins", { ...inPath(id), body }));

export const removeAdmin = (id: string, userId: string) =>
  one<unknown>(api.DELETE("/api/companies/{company_id}/admins/{user_id}", {
    params: { path: { company_id: id, user_id: userId } },
  }));
