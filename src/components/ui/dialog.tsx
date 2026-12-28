"use client";

import {
  Description, Dialog as HeadlessDialog, DialogBackdrop, DialogPanel, DialogTitle,
} from "@headlessui/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Closes with Esc or a button, not by clicking beside it: the panel covers the
 * whole screen, so a stray click never throws away a half-filled form.
 */
export function Dialog({ title, description, onClose, children }: {
  title: string; description?: ReactNode; onClose: () => void; children: ReactNode;
}) {
  return (
    <HeadlessDialog open onClose={onClose} className="relative z-40 outline-none">
      <DialogBackdrop className="fixed inset-0 bg-ink/45" />
      <DialogPanel className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center sm:items-center sm:p-6">
          <div className="w-full max-w-lg rounded-t-xl bg-surface p-5 shadow-xl sm:rounded-xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
                {description && (
                  <Description as="div" className="mt-1 text-sm text-muted">{description}</Description>
                )}
              </div>
              <button type="button" onClick={onClose} aria-label="Close"
                className="-m-2 rounded-md p-2 text-muted hover:bg-canvas">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {children}
          </div>
        </div>
      </DialogPanel>
    </HeadlessDialog>
  );
}
