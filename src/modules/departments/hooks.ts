"use client";

import { useQueryClient } from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";
import { areaKey, useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useDepartments = (query: ListQuery) => useCompanyQuery(
  "departments", ["list", query], (id) => api.listDepartments(id, query), { list: true },
);

export const useDepartment = (departmentId: string | null) => useCompanyQuery(
  "departments", ["one", departmentId], (id) => api.getDepartment(id, departmentId!),
  { enabled: departmentId !== null },
);

export function useReloadDepartment(departmentId: string) {
  const client = useQueryClient();
  const { company } = useCompany();
  return async () => {
    // The list behind the dialog is out of date too.
    void client.invalidateQueries({ queryKey: areaKey(company.id, "departments", "list") });
    return client.fetchQuery({
      queryKey: areaKey(company.id, "departments", "one", departmentId),
      queryFn: () => api.getDepartment(company.id, departmentId),
      staleTime: 0,
    });
  };
}

export const useCreateDepartment = () =>
  useCompanyMutation(api.createDepartment, ["departments"]);

export const useUpdateDepartment = (departmentId: string) => useCompanyMutation(
  (id, body: Schemas["DepartmentUpdate"]) => api.updateDepartment(id, departmentId, body),
  ["departments"],
);
