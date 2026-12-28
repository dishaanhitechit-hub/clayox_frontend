"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

const COMPANIES = "companies";

export const useCompanies = (query: ListQuery) => useQuery({
  queryKey: [COMPANIES, "list", query],
  queryFn: () => api.listCompanies(query),
  placeholderData: keepPreviousData,
});

export const useCompanyRecord = (id: string) =>
  useQuery({ queryKey: [COMPANIES, id], queryFn: () => api.getCompany(id) });

export function useReloadCompany(id: string) {
  const client = useQueryClient();
  return () => client.fetchQuery({
    queryKey: [COMPANIES, id], queryFn: () => api.getCompany(id), staleTime: 0,
  });
}

function useCompaniesMutation<Input, Out>(save: (input: Input) => Promise<Out>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: save,
    // Everything, because users, settings and the switcher show company data too.
    onSuccess: () => client.invalidateQueries(),
  });
}

export const useCreateCompany = () => useCompaniesMutation(api.createCompany);
export const useUpdateCompany = (id: string) =>
  useCompaniesMutation((body: Schemas["CompanyUpdate"]) => api.updateCompany(id, body));
export const useSetCompanyActive = (id: string) =>
  useCompaniesMutation((active: boolean) => api.setCompanyActive(id, active));

export const useAdmins = (id: string) =>
  useQuery({ queryKey: [COMPANIES, id, "admins"], queryFn: () => api.listAdmins(id) });
export const useAddAdmin = (id: string) =>
  useCompaniesMutation((body: Schemas["AdminCreate"]) => api.addAdmin(id, body));
export const useRemoveAdmin = (id: string) =>
  useCompaniesMutation((userId: string) => api.removeAdmin(id, userId));

/** Settings of the selected company. */
export const useSettings = () => useCompanyQuery("settings", [], api.getSettings);

export const useUpdateSettings = () => useCompanyMutation(api.updateSettings, ["settings"]);
