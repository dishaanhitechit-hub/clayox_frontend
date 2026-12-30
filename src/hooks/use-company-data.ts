"use client";

import {
  keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey,
} from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";

/** Modules whose data can change together. */
export type Area = "projects" | "departments" | "users" | "roles" | "settings"
  | "documents";

/** The company is part of every key, so companies never share cached data. */
export const areaKey = (companyId: string, area: Area, ...rest: unknown[]): QueryKey =>
  ["company", companyId, area, ...rest];

export function useCompanyQuery<T>(
  area: Area, key: unknown[], load: (companyId: string) => Promise<T>,
  options: { enabled?: boolean; list?: boolean } = {},
) {
  const { company } = useCompany();
  return useQuery({
    queryKey: areaKey(company.id, area, ...key),
    queryFn: () => load(company.id),
    enabled: options.enabled,
    placeholderData: options.list ? keepPreviousData : undefined,
  });
}

/** Saves something, then refreshes everything it can have changed. */
export function useCompanyMutation<Input, Out>(
  save: (companyId: string, input: Input) => Promise<Out>, changes: Area[],
) {
  const { company } = useCompany();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Input) => save(company.id, input),
    onSuccess: async () => {
      await Promise.all(changes.map((area) =>
        client.invalidateQueries({ queryKey: areaKey(company.id, area) })));
    },
  });
}
