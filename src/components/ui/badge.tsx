import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

const TONES = {
  ok: "bg-ok-soft text-ok",
  off: "bg-canvas text-muted ring-1 ring-inset ring-line",
  brand: "bg-brand-soft text-brand-dark",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ tone = "off", children }: {
  tone?: keyof typeof TONES; children: ReactNode;
}) {
  return (
    <span className={cx(
      "inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
      TONES[tone],
    )}>{children}</span>
  );
}

export function StatusBadge({ active }: { active: boolean }) {
  return active ? <Badge tone="ok">Active</Badge> : <Badge>Inactive</Badge>;
}
