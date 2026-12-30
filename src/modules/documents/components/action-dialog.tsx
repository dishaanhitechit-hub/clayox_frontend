"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { TextAreaField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { requiredText } from "@/lib/fields";
import { useRefreshDocuments } from "@/modules/approvals/hooks";

export interface ActionLook {
  title: string;
  text: string;
  submit: string;
  done: string;
  /** The label of the reason, if the API wants one. */
  reason?: string;
  danger?: boolean;
}

/**
 * Asks before an action on a document. `run` sends the row_version that was on
 * screen when the dialog opened, so nobody acts on a version they did not see.
 */
export function ActionDialog({ look, run, onClose }: {
  look: ActionLook; run: (remarks: string) => Promise<unknown>; onClose: () => void;
}) {
  const refresh = useRefreshDocuments();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(z.object({ remarks: look.reason ? requiredText(2000) : z.string() })),
    defaultValues: { remarks: "" },
  });
  return (
    <Dialog title={look.title} description={look.text} onClose={onClose}>
      <Form form={form} submit={look.submit} danger={look.danger} onCancel={onClose}
        cancelLabel="Go back"
        outdated={["STATUS_NOT_ALLOWED"]}
        onReload={async () => { await refresh(); onClose(); }}
        onSubmit={async ({ remarks }) => {
          await run(remarks);
          toast.done(look.done);
          onClose();
        }}>
        {look.reason && (
          <TextAreaField control={form.control} name="remarks" label={look.reason} autoFocus />
        )}
      </Form>
    </Dialog>
  );
}
