"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";

import { useMe } from "@/contexts/auth-context";
import { useCompany } from "@/contexts/company-context";
import {
  areaKey, DOCUMENT_AREAS, INBOX, useCompanyMutation, useCompanyQuery, useReloadRecord,
} from "@/hooks/use-company-data";
import type { Option, Schemas } from "@/types/common";

import * as api from "./api";

const PAGE_SIZE = 25;

/**
 * Loads people for the setup of approvals. The API's list leaves out the person who asks,
 * but someone who sets up a workflow may well be an approver in it.
 */
export function usePeople() {
  const me = useMe();
  const { company } = useCompany();
  const member = me.companies.some((item) => item.id === company.id);
  return async (q: string): Promise<Option[]> => {
    const others = await api.colleagueOptions(company.id, q);
    const fits = member && me.full_name.toLowerCase().includes(q.toLowerCase());
    return fits ? [{ value: me.id, label: me.full_name, hint: "You" }, ...others] : others;
  };
}

export const useInbox = (page: number) => useQuery({
  queryKey: [INBOX, page],
  queryFn: () => api.listInbox({ page, page_size: PAGE_SIZE }),
  placeholderData: keepPreviousData,
});

/** For the menu. New work also arrives while nothing is clicked here. */
export const useInboxCount = () => useQuery({
  queryKey: [INBOX, "count"],
  queryFn: () => api.listInbox({ page_size: 1 }),
  refetchInterval: 60_000,
}).data?.total;

export const useMyTasks = (documentId: string) =>
  useCompanyQuery("approvals", ["tasks", documentId], () => api.listMyTasks(documentId));

export const useCycles = (documentId: string) =>
  useCompanyQuery("approvals", ["cycles", documentId], (id) => api.listCycles(id, documentId));

export const useActOnTask = () => useCompanyMutation(api.actOnTask, DOCUMENT_AREAS);

/** After "this has changed, reload": loads everything about documents again. */
export function useRefreshDocuments() {
  const client = useQueryClient();
  const { company } = useCompany();
  return () => Promise.all([
    client.invalidateQueries({ queryKey: [INBOX] }),
    ...DOCUMENT_AREAS.map((area) =>
      client.invalidateQueries({ queryKey: areaKey(company.id, area) })),
  ]);
}

export const useInstances = (query: { page: number; status?: string }) => useCompanyQuery(
  "approvals", ["instances", query], (id) => api.listInstances(id, query), { list: true },
);
export const useRetryInstance = () => useCompanyMutation(
  (id, { instanceId, ...body }: Schemas["RetryInput"] & { instanceId: string }) =>
    api.retryInstance(id, instanceId, body), DOCUMENT_AREAS,
);

export const useDelegations = (query: { page: number; everyone?: boolean }) => useCompanyQuery(
  "approvals", ["delegations", query], (id) => api.listDelegations(id, query), { list: true },
);
export const useCreateDelegation = () => useCompanyMutation(api.createDelegation, ["approvals"]);
export const useEndDelegation = () => useCompanyMutation(api.endDelegation, ["approvals"]);

export const useWorkflows = (query: api.WorkflowFilter) => useCompanyQuery(
  "approvals", ["list", query], (id) => api.listWorkflows(id, query), { list: true },
);
export const useWorkflow = (workflowId: string) =>
  useCompanyQuery("approvals", ["one", workflowId], (id) => api.getWorkflow(id, workflowId));
export const useReloadWorkflow = (workflowId: string) =>
  useReloadRecord("approvals", workflowId, api.getWorkflow);
export const useCreateWorkflow = () => useCompanyMutation(api.createWorkflow, ["approvals"]);
export const useUpdateWorkflow = (workflowId: string) => useCompanyMutation(
  (id, body: Schemas["WorkflowUpdate"]) => api.updateWorkflow(id, workflowId, body),
  ["approvals"],
);
export const useDeleteWorkflow = (workflowId: string) =>
  useCompanyMutation((id) => api.deleteWorkflow(id, workflowId), ["approvals"]);
export const useSetWorkflowActive = (workflowId: string) => useCompanyMutation(
  (id, input: { active: boolean; row_version: number }) =>
    api.setWorkflowActive(id, workflowId, input.active, input.row_version), ["approvals"],
);
export const usePreviewWorkflow = (workflowId: string) => useCompanyMutation(
  (id, body: Schemas["PreviewInput"]) => api.previewWorkflow(id, workflowId, body), [],
);
