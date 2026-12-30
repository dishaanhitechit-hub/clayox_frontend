"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Task } from "@/modules/approvals/api";
import { useMyTasks } from "@/modules/approvals/hooks";
import { ACTIONS } from "@/modules/approvals/wording";
import type { DocumentRecord } from "@/modules/documents/api";
import { formatDateTime } from "@/utils/format";

import { TaskDialog, type TaskAction } from "./task-dialog";

/** What this person can decide or answer about the document on this page. */
export function ApprovalPanel({ document }: { document: DocumentRecord }) {
  const tasks = useMyTasks(document.id).data?.rows ?? [];
  return tasks.map((task) => (
    <TaskCard key={task.id} task={task} revisionNo={document.current_revision} />
  ));
}

export function TaskCard({ task, revisionNo }: { task: Task; revisionNo: number }) {
  const [asked, setAsked] = useState<TaskAction | null>(null);
  const actions = task.available_actions.filter((action) => action in ACTIONS);
  if (actions.length === 0) return null;
  const answering = actions.includes("clarification-reply");
  return (
    <section aria-label="Your approval" className="mb-5 rounded-lg border border-brand/40 bg-brand-soft px-4 py-4 sm:px-5">
      <h2 className="font-bold">
        {answering ? `${task.assignee.full_name} asks you a question`
          : task.status === "WAITING_REPLY" ? "Waiting for the answer to your question"
            : "This needs your approval"}
      </h2>
      <p className="text-sm text-muted">
        Level {task.level_no} of {task.level_count}{task.level_name && `, ${task.level_name}`}
        {task.on_behalf_of && ` · on behalf of ${task.on_behalf_of.full_name}`}
        {task.due_at && ` · due ${formatDateTime(task.due_at)}`}
      </p>
      {task.question && (
        <p className="mt-2 break-words whitespace-pre-line">
          <span className="font-semibold">Question:</span> {task.question}
        </p>
      )}
      {task.answer && (
        <p className="mt-1 break-words whitespace-pre-line">
          <span className="font-semibold">Answer:</span> {task.answer}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button key={action} look={ACTIONS[action]!.look === "primary" ? "primary" : "secondary"}
            onClick={() => setAsked({
              taskId: task.id, action, revisionNo, remarksRequired: task.remarks_required,
            })}>
            {ACTIONS[action]!.label}
          </Button>
        ))}
      </div>
      {asked && <TaskDialog asked={asked} onClose={() => setAsked(null)} />}
    </section>
  );
}
