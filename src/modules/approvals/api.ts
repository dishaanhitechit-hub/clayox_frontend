import type { DocumentRecord, Person } from "@/modules/documents/api";
import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

/** Without the right to read the document, title and amount are null. */
export type ApprovalDocument = Pick<DocumentRecord, "id" | "doc_type" | "doc_type_label"
  | "doc_number" | "title" | "project" | "currency" | "status" | "current_revision" | "created_by">
  & { company_id: string; amount: string | null };

export type TaskSummary = Omit<Loaded<Schemas["TaskSummary"],
  "remarks" | "question" | "answer" | "due_at" | "acted_at">, "assignee" | "on_behalf_of"> & {
    assignee: Person; on_behalf_of: Person | null;
  };
export type Task = TaskSummary & {
  instance_id: string;
  document: ApprovalDocument;
  requester: Person;
  cycle_no: number;
  level_name: string | null;
  level_count: number;
  remarks_required: boolean;
  available_actions: string[];
};
export interface Problem { level_no: number | null; reason: string }
export type CycleLevel = Omit<Loaded<Schemas["CycleLevel"],
  "name" | "min_approvals" | "started_at" | "finished_at">, "tasks"> & { tasks: TaskSummary[] };
export type HistoryEntry = Omit<Loaded<Schemas["HistoryEntry"], "level_no" | "remarks">,
  "actor" | "on_behalf_of"> & { actor: Person | null; on_behalf_of: Person | null };
export type Cycle = Omit<Loaded<Schemas["CycleOutput"], "current_level" | "workflow_name"
  | "workflow_version" | "finished_at">, "requester" | "problems" | "levels" | "entries"> & {
    requester: Person; problems: Problem[]; levels: CycleLevel[]; entries: HistoryEntry[];
  };
export type Instance = Omit<Loaded<Schemas["InstanceOutput"], "current_level" | "finished_at">,
  "document" | "requester" | "problems" | "waiting_for"> & {
    document: ApprovalDocument; requester: Person; problems: Problem[]; waiting_for: TaskSummary[];
  };
export type Workflow = Loaded<Schemas["WorkflowOutput"],
  "project_id" | "department_id" | "effective_from" | "effective_to" | "activated_at">;
export type Approver = Loaded<Schemas["ApproverOutput"],
  "role_id" | "role_name" | "user_id" | "user_name">;
export type Level = Omit<Loaded<Schemas["LevelOutput"], "name" | "min_approvals" | "sla_hours">,
  "approvers"> & { approvers: Approver[] };
export type Rule = Omit<Loaded<Schemas["RuleOutput"], "max_amount">, "levels"> & { levels: Level[] };
export type WorkflowRecord = Workflow & { rules: Rule[] };
export type PreviewLevel = Omit<Loaded<Schemas["PreviewLevel"],
  "name" | "min_approvals" | "problem">, "approvers"> & {
    approvers: (Person & { on_behalf_of: Person | null })[];
  };
export interface Preview { min_amount: string; max_amount: string | null; levels: PreviewLevel[] }
export type Delegation = Omit<Loaded<Schemas["DelegationOutput"],
  "doc_type" | "project_id" | "reason" | "ended_at">, "delegator" | "delegate"> & {
    delegator: Person; delegate: Person;
  };

// ---- my work. The company comes from the task, so no company is sent.

export const listInbox = (query: { page?: number; page_size?: number }) =>
  page<Task>(api.GET("/api/approvals/inbox", { params: { query } }));

/** Tasks given to me, and questions about my document that I must answer. */
export const listMyTasks = (documentId: string) =>
  page<Task>(api.GET("/api/approvals/tasks", {
    params: { query: { document_id: documentId, page_size: 100 } },
  }));

const inTask = (taskId: string) => ({ params: { path: { task_id: taskId } } });

export interface TaskInput {
  taskId: string;
  action: string;
  /** The revision that was on screen when the person decided. */
  revisionNo: number;
  remarks: string | null;
  userId: string | null;
}

export function actOnTask(companyId: string, input: TaskInput): Promise<Task> {
  const path = inTask(input.taskId);
  const revision_no = input.revisionNo;
  const remarks = input.remarks ?? "";
  const user_id = input.userId ?? "";
  switch (input.action) {
    case "approve":
      return one(api.POST("/api/approvals/tasks/{task_id}/approve",
        { ...path, body: { revision_no, remarks: input.remarks } }));
    case "reject":
      return one(api.POST("/api/approvals/tasks/{task_id}/reject",
        { ...path, body: { revision_no, remarks } }));
    case "return":
      return one(api.POST("/api/approvals/tasks/{task_id}/return",
        { ...path, body: { revision_no, remarks } }));
    case "clarification":
      return one(api.POST("/api/approvals/tasks/{task_id}/clarification",
        { ...path, body: { revision_no, remarks } }));
    case "clarification-reply":
      return one(api.POST("/api/approvals/tasks/{task_id}/clarification-reply",
        { ...path, body: { remarks } }));
    case "delegate":
      return one(api.POST("/api/approvals/tasks/{task_id}/delegate",
        { ...path, body: { revision_no, remarks, user_id } }));
    case "reassign": // an admin's action, so this one does need the company
      return one(api.POST("/api/approvals/tasks/{task_id}/reassign",
        { ...path, headers: inCompany(companyId), body: { remarks, user_id } }));
    default:
      throw new Error(`Unknown action ${input.action}`);
  }
}

// ---- people and roles to choose from

type Colleague = Loaded<Schemas["Colleague"], "job_title" | "department_name">;

const personOption = (person: Colleague): Option => ({
  value: person.id, label: person.full_name,
  hint: [person.job_title, person.department_name].filter(Boolean).join(" · "),
});

/** People who may take this task. The API leaves out everyone it would refuse. */
export const taskCandidates = async (taskId: string, q: string): Promise<Option[]> =>
  (await one<Colleague[]>(api.GET("/api/approvals/tasks/{task_id}/candidates", {
    params: { ...inTask(taskId).params, query: { q: q || undefined } },
  }))).map(personOption);

/** People who may stand in at the level that is blocked. */
export const instanceCandidates = async (
  companyId: string, instanceId: string, q: string,
): Promise<Option[]> =>
  (await one<Colleague[]>(api.GET("/api/approvals/instances/{instance_id}/candidates", {
    headers: inCompany(companyId),
    params: { path: { instance_id: instanceId }, query: { q: q || undefined } },
  }))).map(personOption);

/** Everyone in the company, except the person who asks. */
export const colleagueOptions = async (companyId: string, q: string): Promise<Option[]> =>
  (await page<Colleague>(api.GET("/api/approvals/colleagues", {
    headers: inCompany(companyId), params: { query: { q: q || undefined } },
  }))).rows.map(personOption);

export const roleNameOptions = async (companyId: string, q: string): Promise<Option[]> =>
  (await page<{ id: string; name: string }>(api.GET("/api/approvals/roles", {
    headers: inCompany(companyId), params: { query: { q: q || undefined } },
  }))).rows.map((role) => ({ value: role.id, label: role.name }));

// ---- approvals of a company

export const listCycles = (companyId: string, documentId: string) =>
  one<Cycle[]>(api.GET("/api/approvals/history", {
    headers: inCompany(companyId), params: { query: { document_id: documentId } },
  }));

export const listInstances = (companyId: string, query: {
  page?: number; page_size?: number; status?: string;
}) => page<Instance>(
  api.GET("/api/approvals/instances", { headers: inCompany(companyId), params: { query } }),
);

export const retryInstance = (companyId: string, id: string, body: Schemas["RetryInput"]) =>
  one<Instance>(api.POST("/api/approvals/instances/{instance_id}/retry", {
    headers: inCompany(companyId), params: { path: { instance_id: id } }, body,
  }));

// ---- cover while away

export const listDelegations = (companyId: string, query: {
  page?: number; page_size?: number; current?: boolean; everyone?: boolean;
}) => page<Delegation>(
  api.GET("/api/approvals/delegations", { headers: inCompany(companyId), params: { query } }),
);

export const createDelegation = (companyId: string, body: Schemas["DelegationInput"]) =>
  one<Delegation>(api.POST("/api/approvals/delegations", { headers: inCompany(companyId), body }));

export const endDelegation = (companyId: string, id: string) =>
  one<unknown>(api.DELETE("/api/approvals/delegations/{delegation_id}", {
    headers: inCompany(companyId), params: { path: { delegation_id: id } },
  }));

// ---- setup

const inWorkflow = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { workflow_id: id } },
});

export type WorkflowFilter = Omit<ListQuery, "is_active"> & {
  doc_type?: string; status?: "DRAFT" | "ACTIVE" | "INACTIVE"; project_id?: string;
};

export const listWorkflows = (companyId: string, query: WorkflowFilter) => page<Workflow>(
  api.GET("/api/approvals/workflows", { headers: inCompany(companyId), params: { query } }),
);

export const getWorkflow = (companyId: string, id: string) =>
  one<WorkflowRecord>(
    api.GET("/api/approvals/workflows/{workflow_id}", inWorkflow(companyId, id)),
  );

export const createWorkflow = (companyId: string, body: Schemas["WorkflowCreate"]) =>
  one<WorkflowRecord>(
    api.POST("/api/approvals/workflows", { headers: inCompany(companyId), body }),
  );

/** Changing one that is or was active answers with a new draft that has its own ID. */
export const updateWorkflow = (companyId: string, id: string, body: Schemas["WorkflowUpdate"]) =>
  one<WorkflowRecord>(
    api.PUT("/api/approvals/workflows/{workflow_id}", { ...inWorkflow(companyId, id), body }),
  );

export const deleteWorkflow = (companyId: string, id: string) =>
  one<unknown>(api.DELETE("/api/approvals/workflows/{workflow_id}", inWorkflow(companyId, id)));

export const setWorkflowActive = (
  companyId: string, id: string, active: boolean, row_version: number,
) => {
  const input = { ...inWorkflow(companyId, id), body: { row_version } };
  return one<WorkflowRecord>(active
    ? api.POST("/api/approvals/workflows/{workflow_id}/activate", input)
    : api.POST("/api/approvals/workflows/{workflow_id}/deactivate", input));
};

export const previewWorkflow = (companyId: string, id: string, body: Schemas["PreviewInput"]) =>
  one<Preview>(api.POST("/api/approvals/workflows/{workflow_id}/preview", {
    ...inWorkflow(companyId, id), body,
  }));
