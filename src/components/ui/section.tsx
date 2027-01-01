"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

import { cx } from "@/lib/cx";

export function PageHeader({ title, badge, description, actions }: {
  title: string; badge?: ReactNode; description?: ReactNode; actions?: ReactNode;
}) {
  return (
    // The title bar of the page: it reaches the edges, and stays while the page scrolls.
    <header className="-mx-4 -mt-4 mb-5 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-page px-4 py-2.5 sm:-mx-6 sm:px-6 lg:sticky lg:top-0 lg:z-10 lg:-mt-6 lg:mb-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-lg font-semibold tracking-tight break-words">{title}</h1>
          {badge}
        </div>
        {description && <div className="text-sm text-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, description, actions, children }: {
  title?: string; description?: ReactNode; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <section className="mb-5 overflow-clip rounded-xl border border-line bg-surface">
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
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
    <section className="mb-2 overflow-clip rounded-xl border border-line bg-surface">
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold -outline-offset-2 hover:bg-menu">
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
