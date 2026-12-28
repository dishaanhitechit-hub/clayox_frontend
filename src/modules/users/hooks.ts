"use client";

import { useQueryClient } from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";
import { areaKey, useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useUsers = (query: ListQuery) =>
  useCompanyQuery("users", ["list", query], (id) => api.listUsers(id, query), { list: true });

export const useUser = (userId: string | null, enabled = true) =>
  useCompanyQuery("users", ["one", userId], (id) => api.getUser(id, userId!), {
    enabled: enabled && userId !== null,
  });

export function useReloadUser(userId: string) {
  const client = useQueryClient();
  const { company } = useCompany();
  return () => client.fetchQuery({
    queryKey: areaKey(company.id, "users", "one", userId),
    queryFn: () => api.getUser(company.id, userId),
    staleTime: 0,
  });
}

export const useCreateUser = () => useCompanyMutation(api.createUser, ["users"]);

// Department lists show the name of the head.
export const useUpdateUser = (userId: string) => useCompanyMutation(
  (id, body: Schemas["UserUpdate"]) => api.updateUser(id, userId, body), ["users", "departments"],
);

export const useSetUserActive = (userId: string) => useCompanyMutation(
  (id, active: boolean) => api.setUserActive(id, userId, active), ["users"],
);

export const useSetUserLocked = (userId: string) => useCompanyMutation(
  (id, locked: boolean) => api.setUserLocked(id, userId, locked), ["users"],
);

export const useCreatePasswordLink = (userId: string) => useCompanyMutation(
  (id) => api.createPasswordLink(id, userId), [],
);

export const useAssignments = (userId: string) =>
  useCompanyQuery("users", ["assignments", userId], (id) => api.getAssignments(id, userId));

export const useSetAssignments = (userId: string) => useCompanyMutation(
  (id, body: Schemas["AssignmentsInput"]) => api.setAssignments(id, userId, body), ["users"],
);
