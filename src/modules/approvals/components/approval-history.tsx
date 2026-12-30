"use client";

import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { Alert, EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { words } from "@/lib/words";
import type { Cycle, TaskSummary } from "@/modules/approvals/api";
import { useCycles } from "@/modules/approvals/hooks";
import {
  completionWords, CYCLE_STATUS, LEVEL_STATUS, levelName, problemWords, TASK_STATUS,
} from "@/modules/approvals/wording";
import { formatDateTime } from "@/utils/format";

const TONES: Record<string, "ok" | "brand" | "warn" | "danger"> = {
  APPROVED: "ok", COMPLETED: "ok", CARRIED_FORWARD: "ok", PENDING: "brand", ACTIVE: "brand",
  WAITING_REPLY: "warn", RETURNED: "warn", CONFIG_ERROR: "danger", REJECTED: "danger",
};

/** Every time the document was sent for approval, newest first. */
export function ApprovalHistory({ documentId }: { documentId: string }) {
  const query = useCycles(documentId);
  const cycles = [...query.data ?? []].sort((a, b) => b.cycle_no - a.cycle_no);
  return (
    <Section title="Approval">
      {query.isPending && <Loading />}
      {!query.data && query.isError && (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      )}
      {query.data?.length === 0 && <EmptyState title="Not sent for approval yet" />}
      <ul className="divide-y divide-line">
        {cycles.map((cycle) => <CycleItem key={cycle.instance_id} cycle={cycle} />)}
      </ul>
    </Section>
  );
}

/** Someone who passed the task on, or was replaced, is not one of the approvers any more. */
const isApprover = (task: TaskSummary) => !["DELEGATED", "REASSIGNED"].includes(task.status);

function CycleItem({ cycle }: { cycle: Cycle }) {
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-semibold">Round {cycle.cycle_no}</h3>
        <Badge tone={TONES[cycle.status]}>{CYCLE_STATUS[cycle.status] ?? words(cycle.status)}</Badge>
      </div>
      <p className="text-sm text-muted">
        Revision {cycle.revision_no}, sent by {cycle.requester.full_name},{" "}
        {formatDateTime(cycle.started_at)}
        {cycle.workflow_name && ` · ${cycle.workflow_name}, version ${cycle.workflow_version}`}
      </p>
      {cycle.problems.length > 0 && (
        <Alert tone="warn" className="mt-3">
          <p className="font-semibold">Nobody can approve this yet. An admin has to correct the setup.</p>
          {cycle.problems.map((problem) => (
            <p key={problemWords(problem)}>{problemWords(problem)}</p>
          ))}
        </Alert>
      )}
      <ol className="mt-3 space-y-3">
        {cycle.levels.map((level) => (
          <li key={level.level_no}>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium">{levelName(level)}</span>
              <Badge tone={TONES[level.status]}>{LEVEL_STATUS[level.status] ?? words(level.status)}</Badge>
              {level.tasks.filter(isApprover).length > 1 && (
                <span className="text-sm text-muted">{completionWords(level)}</span>
              )}
            </p>
            <ul className="mt-1 space-y-1.5">
              {level.tasks.map((task) => <TaskLine key={task.id} task={task} />)}
            </ul>
          </li>
        ))}
      </ol>
      {cycle.entries.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="font-medium text-brand">Every step</summary>
          <ol className="mt-2 space-y-1">
            {cycle.entries.map((entry) => (
              <li key={entry.id} className="break-words">
                <span className="text-muted">{formatDateTime(entry.acted_at)}</span>{" "}
                {words(entry.action)}
                {entry.level_no && `, level ${entry.level_no}`}
                {entry.actor && ` · ${entry.actor.full_name}`}
                {entry.on_behalf_of && ` for ${entry.on_behalf_of.full_name}`}
                {entry.remarks && ` · “${entry.remarks}”`}
              </li>
            ))}
          </ol>
        </details>
      )}
    </li>
  );
}

function TaskLine({ task }: { task: TaskSummary }) {
  return (
    <li className="border-l-2 border-line pl-3 text-sm">
      <p>
        <span className="font-medium">{task.assignee.full_name}</span>
        {task.on_behalf_of && ` for ${task.on_behalf_of.full_name}`}
        {" · "}{TASK_STATUS[task.status] ?? words(task.status)}
        {task.acted_at && <span className="text-muted"> · {formatDateTime(task.acted_at)}</span>}
      </p>
      {task.question && <p className="break-words whitespace-pre-line">Question: {task.question}</p>}
      {task.answer && <p className="break-words whitespace-pre-line">Answer: {task.answer}</p>}
      {task.remarks && <p className="break-words whitespace-pre-line text-muted">{task.remarks}</p>}
    </li>
  );
}
