"use client";

import { useQueryClient } from "@tanstack/react-query";

import { useCompany } from "@/contexts/company-context";
import { areaKey, useCompanyMutation, useCompanyQuery } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useProjects = (query: ListQuery) => useCompanyQuery(
  "projects", ["list", query], (id) => api.listProjects(id, query), { list: true },
);

export const useProject = (projectId: string) =>
  useCompanyQuery("projects", ["one", projectId], (id) => api.getProject(id, projectId));

export function useReloadProject(projectId: string) {
  const client = useQueryClient();
  const { company } = useCompany();
  return () => client.fetchQuery({
    queryKey: areaKey(company.id, "projects", "one", projectId),
    queryFn: () => api.getProject(company.id, projectId),
    staleTime: 0,
  });
}

export const useCreateProject = () => useCompanyMutation(api.createProject, ["projects"]);

export const useUpdateProject = (projectId: string) => useCompanyMutation(
  (id, body: Schemas["ProjectUpdate"]) => api.updateProject(id, projectId, body),
  ["projects", "documents"],
);

export const useSetProjectActive = (projectId: string) => useCompanyMutation(
  (id, active: boolean) => api.setProjectActive(id, projectId, active), ["projects"],
);

export const useMembers = (projectId: string) =>
  useCompanyQuery("projects", ["members", projectId], (id) => api.listMembers(id, projectId));

export const useAddMember = () => useCompanyMutation(
  (id, input: { projectId: string; userId: string }) =>
    api.addMember(id, input.projectId, input.userId), ["projects"],
);

// Project roles end with the membership.
export const useRemoveMember = (projectId: string) => useCompanyMutation(
  (id, userId: string) => api.removeMember(id, projectId, userId), ["projects", "users"],
);
