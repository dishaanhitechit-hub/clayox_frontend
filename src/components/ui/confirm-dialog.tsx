"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert } from "@/components/ui/states";
import { messageOf } from "@/services/api-error";

/** Asks before an action. Stays open with the reason if the action is refused. */
export function ConfirmDialog({ title, children, confirm, danger = false, onConfirm, onClose }: {
  title: string; children: ReactNode; confirm: string; danger?: boolean;
  onConfirm: () => Promise<unknown>; onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setProblem(null);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setProblem(messageOf(error));
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} description={children} onClose={onClose}>
      {problem && <Alert className="mb-4">{problem}</Alert>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button look={danger ? "danger" : "primary"} busy={busy} onClick={run}>{confirm}</Button>
      </div>
    </Dialog>
  );
}
