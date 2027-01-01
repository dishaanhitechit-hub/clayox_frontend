import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

const TONES = {
  ok: "bg-ok-soft text-ok",
  off: "bg-canvas text-muted",
  brand: "bg-brand-soft text-brand-dark",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

/** The words carry the meaning. The colour only helps to find them. */
export function Badge({ tone = "off", children }: {
  tone?: keyof typeof TONES; children: ReactNode;
}) {
  return (
    <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 align-middle text-xs font-medium whitespace-nowrap", TONES[tone])}>
      {children}
    </span>
  );
}

/** Active is the normal case, so only inactive stands out. */
export function StatusBadge({ active }: { active: boolean }) {
  return active ? <span className="text-sm text-muted">Active</span> : <Badge tone="warn">Inactive</Badge>;
}
