"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ComboboxField, TextAreaField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { optionalText, requiredChoice, requiredText } from "@/lib/fields";
import { taskCandidates } from "@/modules/approvals/api";
import { useActOnTask, useRefreshDocuments } from "@/modules/approvals/hooks";
import { ACTIONS } from "@/modules/approvals/wording";

/** The situation is not the one the person decided about: look again first. */
const OUTDATED = ["REVISION_CHANGED", "TASK_CLOSED"];

export interface TaskAction {
  taskId: string;
  action: string;
  /** What was on screen when the dialog opened. Never a newer one. */
  revisionNo: number;
  remarksRequired: boolean;
}

export function TaskDialog({ asked, onClose }: { asked: TaskAction; onClose: () => void }) {
  const { company } = useCompany();
  const act = useActOnTask();
  const refresh = useRefreshDocuments();
  const toast = useToast();
  const look = ACTIONS[asked.action]!;
  const optional = asked.action === "approve" && !asked.remarksRequired;
  const form = useForm({
    resolver: zodResolver(z.object({
      remarks: optional ? optionalText(2000) : requiredText(2000),
      user_id: look.person ? requiredChoice : z.string(),
    })),
    defaultValues: { remarks: "", user_id: "" },
  });
  return (
    <Dialog title={look.title} description={look.hint} onClose={onClose}>
      <Form form={form} submit={look.submit} danger={look.look === "danger"} onCancel={onClose}
        outdated={OUTDATED}
        onReload={async () => { await refresh(); onClose(); }}
        onSubmit={async ({ remarks, user_id }) => {
          await act.mutateAsync({
            taskId: asked.taskId, action: asked.action, revisionNo: asked.revisionNo,
            remarks, userId: user_id || null,
          });
          toast.done(look.done);
          onClose();
        }}>
        {look.person && (
          <ComboboxField control={form.control} name="user_id" label={look.person}
            hint="Only people who may approve this document are listed."
            source={[company.id, "task-candidates", asked.taskId]}
            load={(q) => taskCandidates(asked.taskId, q)} />
        )}
        <TextAreaField control={form.control} name="remarks" label={look.text} optional={optional}
          autoFocus={!look.person} />
      </Form>
    </Dialog>
  );
}
