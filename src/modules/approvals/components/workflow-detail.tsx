"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MoreMenu } from "@/components/ui/more-menu";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import type { Rule } from "@/modules/approvals/api";
import {
  useDeleteWorkflow, useSetWorkflowActive, useWorkflow,
} from "@/modules/approvals/hooks";
import { approverWords, bandWords, completionWords, levelName } from "@/modules/approvals/wording";
import { useDocumentTypes } from "@/modules/documents/hooks";
import { formatDay } from "@/utils/format";

import { Scope, WorkflowStatus } from "./workflow-list";
import { WorkflowPreview } from "./workflow-preview";

export function WorkflowDetail({ workflowId }: { workflowId: string }) {
  const { access } = useCompany();
  const query = useWorkflow(workflowId);
  const types = useDocumentTypes().data ?? [];
  const setActive = useSetWorkflowActive(workflowId);
  const remove = useDeleteWorkflow(workflowId);
  const router = useRouter();
  const toast = useToast();
  // The version is the one on screen when the question was asked.
  const [asking, setAsking] = useState<{ what: "active" | "delete"; version: number } | null>(null);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const workflow = query.data;
  const active = workflow.status === "ACTIVE";
  const ask = (what: "active" | "delete") => setAsking({ what, version: workflow.row_version });
  const close = () => setAsking(null);
  return (
    <>
      <PageHeader title={workflow.name} badge={<WorkflowStatus status={workflow.status} />}
        description={`${types.find((type) => type.code === workflow.doc_type)?.label ?? workflow.doc_type} · version ${workflow.version}`}
        actions={access.can("approvals.configure") && (
          <>
            <ButtonLink href={`/approval-setup/${workflow.id}/edit`}>
              {workflow.status === "DRAFT" ? "Edit" : "New version"}
            </ButtonLink>
            <Button look={active ? "secondary" : "primary"} onClick={() => ask("active")}>
              {active ? "Deactivate" : "Activate"}
            </Button>
            <MoreMenu items={[workflow.status === "DRAFT"
              && { label: "Delete", onClick: () => ask("delete") }]} />
          </>
        )} />
      <Section>
        <Details items={[
          ["Used for", <Scope key="scope" workflow={workflow} />],
          ["From", workflow.effective_from ? formatDay(workflow.effective_from) : "At once"],
          ["Until", workflow.effective_to ? formatDay(workflow.effective_to) : "No end"],
          ["Sent again with only small changes", workflow.minor_change_policy === "CARRY_FORWARD"
            ? "Levels that were approved stay approved" : "Everyone approves again"],
        ]} />
      </Section>
      {[...workflow.rules]
        .sort((a, b) => Number(a.min_amount) - Number(b.min_amount))
        .map((rule, index) => <Band key={index} rule={rule} />)}
      <WorkflowPreview workflowId={workflow.id} />

      {asking?.what === "active" && (
        <ConfirmDialog onClose={close} danger={active} confirm={active ? "Deactivate" : "Activate"}
          title={active ? `Deactivate ${workflow.name}?` : `Activate ${workflow.name}?`}
          onConfirm={async () => {
            await setActive.mutateAsync({ active: !active, row_version: asking.version });
            toast.done(active ? "Workflow deactivated." : "Workflow activated.");
          }}>
          {active
            ? "New documents of this kind can no longer be approved, unless another workflow fits. Running approvals continue."
            : "It is used from now on, or from its first day. It replaces the active version of the same workflow. Running approvals continue as they are."}
        </ConfirmDialog>
      )}
      {asking?.what === "delete" && (
        <ConfirmDialog title="Delete this draft?" confirm="Delete" danger onClose={close}
          onConfirm={async () => {
            await remove.mutateAsync();
            toast.done("Draft deleted.");
            router.replace("/approval-setup");
          }}>
          This cannot be undone. Other versions stay as they are.
        </ConfirmDialog>
      )}
    </>
  );
}

function Band({ rule }: { rule: Rule }) {
  return (
    <Section title={bandWords(rule)}>
      <ol className="divide-y divide-line">
        {rule.levels.map((level) => (
          <li key={level.level_no} className="py-3">
            <p className="font-medium">{levelName(level)}</p>
            <ul className="list-inside list-disc">
              {level.approvers.map((approver, index) => <li key={index}>{approverWords(approver)}</li>)}
            </ul>
            <p className="mt-1 text-sm text-muted">
              {[
                level.approvers.length > 1 || level.approvers[0]?.holder_rule === "EVERY"
                  ? completionWords(level) : "",
                level.remarks_required ? "Remarks required" : "",
                level.allow_delegation ? "" : "Cannot be passed to a colleague",
                level.sla_hours ? `Due after ${level.sla_hours} hours` : "",
              ].filter(Boolean).join(" · ")}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
