import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export type Role = Loaded<Schemas["RoleOutput"], "description">;
export type PermissionModule = Loaded<Omit<Schemas["PermissionModule"], "permissions">>
  & { permissions: Loaded<Schemas["PermissionAction"]>[] };

const inRole = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { role_id: id } },
});

export const listRoles = (companyId: string, query: ListQuery) =>
  page<Role>(api.GET("/api/roles", { headers: inCompany(companyId), params: { query } }));

export const getRole = (companyId: string, id: string) =>
  one<Role>(api.GET("/api/roles/{role_id}", inRole(companyId, id)));

export const createRole = (companyId: string, body: Schemas["RoleCreate"]) =>
  one<Role>(api.POST("/api/roles", { headers: inCompany(companyId), body }));

export const updateRole = (companyId: string, id: string, body: Schemas["RoleUpdate"]) =>
  one<Role>(api.PUT("/api/roles/{role_id}", { ...inRole(companyId, id), body }));

export const setRolePermissions = (
  companyId: string, id: string, body: Schemas["RolePermissionsInput"],
) => one<Role>(api.PUT("/api/roles/{role_id}/permissions", { ...inRole(companyId, id), body }));

export const deleteRole = (companyId: string, id: string) =>
  one<unknown>(api.DELETE("/api/roles/{role_id}", inRole(companyId, id)));

export const listPermissions = (companyId: string) =>
  one<PermissionModule[]>(api.GET("/api/permissions", { headers: inCompany(companyId) }));

export async function roleOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listRoles(companyId, { q: q || undefined });
  return rows.map((row) => ({ value: row.id, label: row.name, hint: row.description }));
}
