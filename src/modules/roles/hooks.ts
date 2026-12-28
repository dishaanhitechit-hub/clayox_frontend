"use client";

import { useQueryClient } from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";
import { areaKey, useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";
import type { ListQuery } from "@/types/common";

import * as api from "./api";

export const useRoles = (query: ListQuery) =>
  useCompanyQuery("roles", ["list", query], (id) => api.listRoles(id, query), { list: true });

export const useRole = (roleId: string) =>
  useCompanyQuery("roles", ["one", roleId], (id) => api.getRole(id, roleId));

export const usePermissionCatalogue = () =>
  useCompanyQuery("roles", ["catalogue"], api.listPermissions);

export function useReloadRole(roleId: string) {
  const client = useQueryClient();
  const { company } = useCompany();
  return () => client.fetchQuery({
    queryKey: areaKey(company.id, "roles", "one", roleId),
    queryFn: () => api.getRole(company.id, roleId),
    staleTime: 0,
  });
}

export const useCreateRole = () => useCompanyMutation(api.createRole, ["roles"]);

export interface RoleChange {
  name: string;
  description: string | null;
  permissions: string[];
}

const same = (a: string[], b: string[]) => {
  const other = new Set(b);
  return a.length === b.length && a.every((key) => other.has(key));
};

/**
 * The API saves the name and the permissions separately, each with its own
 * version check. onSaved reports every step, so a retry after a failed second
 * step continues from the version of the first one.
 */
export const useSaveRole = () => useCompanyMutation(
  async (companyId, { base, change, onSaved }: {
    base: api.Role; change: RoleChange; onSaved: (role: api.Role) => void;
  }) => {
    let role = base;
    if (change.name !== role.name || change.description !== role.description) {
      role = await api.updateRole(companyId, role.id, {
        name: change.name, description: change.description, row_version: role.row_version,
      });
      onSaved(role);
    }
    if (!same(change.permissions, role.permissions)) {
      role = await api.setRolePermissions(companyId, role.id, {
        permissions: change.permissions, row_version: role.row_version,
      });
      onSaved(role);
    }
    return role;
  }, ["roles", "users"],
);

export const useDeleteRole = (roleId: string) =>
  useCompanyMutation((id) => api.deleteRole(id, roleId), ["roles"]);
