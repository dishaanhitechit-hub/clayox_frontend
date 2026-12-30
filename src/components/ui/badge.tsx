import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

const TONES = {
  ok: "bg-ok",
  off: "bg-field",
  brand: "bg-brand",
  warn: "bg-warn",
  danger: "bg-danger",
};

/** The words carry the meaning. The dot only helps to find them. */
export function Badge({ tone = "off", children }: {
  tone?: keyof typeof TONES; children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 align-middle text-sm font-normal whitespace-nowrap">
      <span className={cx("size-1.5 rounded-full", TONES[tone])} aria-hidden />
      {children}
    </span>
  );
}

/** Active is the normal case, so only inactive stands out. */
export function StatusBadge({ active }: { active: boolean }) {
  return active ? <span className="text-sm text-muted">Active</span> : <Badge tone="warn">Inactive</Badge>;
}
