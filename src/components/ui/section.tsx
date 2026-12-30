"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

import { cx } from "@/lib/cx";

export function PageHeader({ title, badge, description, actions }: {
  title: string; badge?: ReactNode; description?: ReactNode; actions?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold tracking-tight break-words">{title}</h1>
          {badge}
        </div>
        {description && <div className="mt-0.5 text-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, description, actions, children }: {
  title?: string; description?: ReactNode; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <section className="mb-5 rounded-md border border-line bg-surface">
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-band px-4 py-2 text-white [--color-muted:#d3dae2]">
          <div>
            <h2 className="font-semibold">{title}</h2>
            {description && <div className="text-sm text-muted">{description}</div>}
          </div>
          {actions}
        </div>
      )}
      <div data-panel className="p-4">{children}</div>
    </section>
  );
}

/** For what few people need: closed at first, and only drawn once it is opened. */
export function FoldedSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="mb-2 rounded-md border border-line bg-surface">
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between bg-band px-4 py-2 text-white [--color-muted:#d3dae2] text-left font-semibold">
          {title}
          <ChevronDown aria-hidden
            className={cx("size-4 text-muted transition-transform", open && "rotate-180")} />
        </button>
      </h2>
      {open && <div data-panel className="border-t border-line p-4">{children}</div>}
    </section>
  );
}

/** Label and value pairs of one record. What is not filled in is left out. */
export function Details({ items }: { items: [label: string, value: ReactNode][] }) {
  const filled = items.filter(([, value]) => value && value !== "—");
  if (filled.length === 0) return <p className="text-muted">No details yet.</p>;
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-3">
      {filled.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
