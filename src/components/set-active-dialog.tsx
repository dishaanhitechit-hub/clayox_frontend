"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

/** Master data is never deleted, only switched off and on. */
export function SetActiveDialog({ name, active, onConfirm, onClose }: {
  name: string; active: boolean; onConfirm: (active: boolean) => Promise<unknown>;
  onClose: () => void;
}) {
  const toast = useToast();
  return (
    <ConfirmDialog danger={active} onClose={onClose}
      title={active ? `Deactivate ${name}?` : `Activate ${name}?`}
      confirm={active ? "Deactivate" : "Activate"}
      onConfirm={async () => {
        await onConfirm(!active);
        toast.done(active ? `${name} was deactivated.` : `${name} was activated.`);
      }}>
      {active ? "It can no longer be chosen. Existing documents keep it."
        : "It can be chosen again."}
    </ConfirmDialog>
  );
}
