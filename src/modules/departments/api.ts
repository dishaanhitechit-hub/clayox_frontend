import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export type Department = Loaded<Schemas["DepartmentOutput"], "head_user_id" | "head_name">;

const inDepartment = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { department_id: id } },
});

export const listDepartments = (companyId: string, query: ListQuery) =>
  page<Department>(api.GET("/api/departments", { headers: inCompany(companyId), params: { query } }));

export const getDepartment = (companyId: string, id: string) =>
  one<Department>(api.GET("/api/departments/{department_id}", inDepartment(companyId, id)));

export const createDepartment = (companyId: string, body: Schemas["DepartmentCreate"]) =>
  one<Department>(api.POST("/api/departments", { headers: inCompany(companyId), body }));

export const updateDepartment = (
  companyId: string, id: string, body: Schemas["DepartmentUpdate"],
) => one<Department>(
  api.PUT("/api/departments/{department_id}", { ...inDepartment(companyId, id), body }),
);

export async function departmentOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listDepartments(companyId, { q: q || undefined, is_active: true });
  return rows.map((row) => ({ value: row.id, label: row.name }));
}
