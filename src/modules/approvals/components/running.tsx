"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { DataTable } from "@/components/data-table";
import { SelectFilter, oneOf } from "@/components/filters";
import { ComboboxField, TextAreaField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { optionalChoice, optionalText } from "@/lib/fields";
import { instanceCandidates, type Instance } from "@/modules/approvals/api";
import { useInstances, useRefreshDocuments, useRetryInstance } from "@/modules/approvals/hooks";
import { CYCLE_STATUS, problemWords, TASK_STATUS } from "@/modules/approvals/wording";
import { documentHref } from "@/modules/documents/wording";
import { formatDateTime } from "@/utils/format";

import { SetupTabs } from "./setup-tabs";
import { TaskDialog, type TaskAction } from "./task-dialog";

const FILTERS = ["state"] as const;
const STATES = Object.keys(CYCLE_STATUS);

/** For admins: documents that are stuck, and approvers who have to be replaced. */
export function RunningApprovals() {
  const { access } = useCompany();
  const params = useListParams(FILTERS);
  // Blocked ones first: they wait for an admin.
  const chosen = params.extra.state;
  const status = chosen === "all" ? "" : oneOf(STATES, chosen) || "CONFIG_ERROR";
  const query = useInstances({ page: params.page, ...(status && { status }) });
  const [retrying, setRetrying] = useState<Instance | null>(null);
  const [replacing, setReplacing] = useState<TaskAction | null>(null);
  const mayChange = access.can("approvals.configure");
  return (
    <>
      <PageHeader title="Approval setup" />
      <SetupTabs />
      <DataTable query={query} params={params} withStatus={false} caption="Approvals"
        rowKey={(row) => row.id}
        filters={
          <SelectFilter label="Status" all="All" value={status}
            options={STATES.map((value) => ({ value, label: CYCLE_STATUS[value]! }))}
            onChange={(value) => params.change({ state: value || "all" })} />
        }
        empty={<EmptyState title={status === "CONFIG_ERROR" ? "Nothing is blocked" : "Nothing found"}>
          {status === "CONFIG_ERROR" && "Documents show up here when nobody can approve them."}
        </EmptyState>}
        columns={[
          {
            header: "Document", cell: ({ document, ...row }) => (
              <>
                {document.amount === null
                  ? <span className="font-semibold">{document.doc_number}</span>
                  : (
                    <Link href={documentHref(document.doc_type, document.id)}
                      className="font-semibold break-words text-brand hover:underline">
                      {document.doc_number}
                    </Link>
                  )}
                <span className="block text-sm text-muted">
                  {document.project.name} · {row.requester.full_name} · {formatDateTime(row.started_at)}
                </span>
                {row.problems.map((problem) => (
                  <span key={problemWords(problem)} className="mt-1 block text-sm text-danger">
                    {problemWords(problem)}
                  </span>
                ))}
              </>
            ),
          },
          {
            header: "Waiting for", cell: (row) => row.waiting_for.length === 0 ? "—" : (
              <ul className="space-y-1">
                {row.waiting_for.map((task) => (
                  <li key={task.id} className="flex flex-wrap items-center gap-x-2">
                    {task.assignee.full_name}
                    <span className="text-sm text-muted">
                      level {task.level_no}{task.status !== "PENDING" && `, ${TASK_STATUS[task.status]?.toLowerCase()}`}
                    </span>
                    {mayChange && (
                      <Button look="quiet" aria-label={`Replace ${task.assignee.full_name}`}
                        onClick={() => setReplacing({
                          taskId: task.id, action: "reassign", remarksRequired: true,
                          revisionNo: row.revision_no,
                        })}>Replace</Button>
                    )}
                  </li>
                ))}
              </ul>
            ),
          },
          {
            header: "Status", cell: (row) => (
              <Badge tone={row.status === "CONFIG_ERROR" ? "danger" : row.status === "PENDING" ? "brand" : "off"}>
                {CYCLE_STATUS[row.status] ?? row.status}
              </Badge>
            ),
          },
          {
            header: "Action", align: "right", cell: (row) => mayChange && row.status === "CONFIG_ERROR" && (
              <Button onClick={() => setRetrying(row)}
                aria-label={`Try ${row.document.doc_number} again`}>Try again</Button>
            ),
          },
        ]} />
      {retrying && <RetryDialog instance={retrying} onClose={() => setRetrying(null)} />}
      {replacing && <TaskDialog asked={replacing} onClose={() => setReplacing(null)} />}
    </>
  );
}

function RetryDialog({ instance, onClose }: { instance: Instance; onClose: () => void }) {
  const { company } = useCompany();
  const retry = useRetryInstance();
  const refresh = useRefreshDocuments();
  const toast = useToast();
  const [stillBlocked, setStillBlocked] = useState<string[]>([]);
  const form = useForm({
    resolver: zodResolver(z.object({
      user_id: optionalChoice, remarks: optionalText(2000),
    }).refine(({ user_id, remarks }) => !user_id || remarks, {
      path: ["remarks"], message: "Say why this person decides.",
    })),
    defaultValues: { user_id: null, remarks: "" },
  });
  const standIn = useWatch({ control: form.control, name: "user_id" });
  // The API accepts a stand-in only when the approval had already begun.
  const begun = instance.current_level !== null;
  return (
    <Dialog title={`Try ${instance.document.doc_number} again`} onClose={onClose}
      description="Correct the workflow, the roles or the people first.">
      <Form form={form} submit="Try again" onCancel={onClose} outdated={["NOT_BLOCKED"]}
        onReload={async () => { await refresh(); onClose(); }}
        onSubmit={async (values) => {
          setStillBlocked([]);
          const now = await retry.mutateAsync({ instanceId: instance.id, ...values });
          if (now.status === "CONFIG_ERROR") {
            setStillBlocked(now.problems.map(problemWords));
          } else {
            // With cover arranged, it can be someone else than the chosen stand-in.
            const names = now.waiting_for.map((task) => task.assignee.full_name).join(", ");
            toast.done(names ? `The approval goes on with ${names}.` : "The approval goes on.");
            onClose();
          }
        }}>
        {stillBlocked.length > 0 && (
          <Alert tone="warn">
            <p className="font-semibold">Still blocked:</p>
            {stillBlocked.map((text) => <p key={text}>{text}</p>)}
          </Alert>
        )}
        {begun && (
          <ComboboxField control={form.control} name="user_id" label="Stand-in" optional
            hint="Decides where no approver was found. Only people who may approve this document are listed."
            source={[company.id, "stand-ins", instance.id]}
            load={(q) => instanceCandidates(company.id, instance.id, q)} />
        )}
        <TextAreaField control={form.control} name="remarks" label={standIn ? "Reason" : "Remarks"}
          optional={!standIn} />
      </Form>
    </Dialog>
  );
}
