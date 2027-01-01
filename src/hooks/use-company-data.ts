"use client";

import {
  keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey,
} from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";

/** Modules whose data can change together. */
export type Area = "projects" | "departments" | "users" | "roles" | "settings"
  | "documents" | "approvals" | "requisitions" | "orders" | "procurement" | "products"
  | "cost-centres" | "suppliers" | "customers" | "transport" | "stock" | "gate-entries" | "grns"
  | "goods-issues" | "stock-adjustments" | "dispatches";

/** Everything that shows a document. Any change to one can change all of these. */
export const DOCUMENT_AREAS: Area[] = [
  "documents", "approvals", "requisitions", "orders", "procurement", "stock", "gate-entries",
  "grns", "goods-issues", "stock-adjustments", "dispatches",
];

/** The approvals waiting for this person, from all companies. */
export const INBOX = "inbox";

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
      void client.invalidateQueries({ queryKey: ["options", company.id] }); // the pickers
      await Promise.all([
        ...changes.map((area) => client.invalidateQueries({ queryKey: areaKey(company.id, area) })),
        ...(changes.includes("approvals") ? [client.invalidateQueries({ queryKey: [INBOX] })] : []),
      ]);
    },
  });
}

/** Gets the latest version of a record, for a form whose record someone else changed. */
export function useReloadRecord<T>(
  area: Area, id: string, load: (companyId: string, id: string) => Promise<T>,
) {
  const { company } = useCompany();
  const client = useQueryClient();
  return async () => {
    // The list behind the dialog is out of date too.
    void client.invalidateQueries({ queryKey: areaKey(company.id, area, "list") });
    return client.fetchQuery({
      queryKey: areaKey(company.id, area, "one", id),
      queryFn: () => load(company.id, id),
      staleTime: 0,
    });
  };
}
