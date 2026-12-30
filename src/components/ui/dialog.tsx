"use client";

import {
  Description, Dialog as HeadlessDialog, DialogBackdrop, DialogPanel, DialogTitle,
} from "@headlessui/react";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

/**
 * Closes with Esc or a button, not by clicking beside it: the panel covers the
 * whole screen, so a stray click never throws away a half-filled form.
 */
export function Dialog({ title, description, wide = false, onClose, children }: {
  title: string; wide?: boolean; description?: ReactNode; onClose: () => void; children: ReactNode;
}) {
  return (
    <HeadlessDialog open onClose={onClose} className="relative z-40 outline-none">
      <DialogBackdrop className="fixed inset-0 bg-ink/30" />
      <DialogPanel className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center sm:items-center sm:p-6">
          <div className={cx("w-full rounded-t-xl border border-field bg-surface p-5 shadow-xl sm:rounded-xl sm:p-6",
            wide ? "max-w-2xl" : "max-w-lg")}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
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
