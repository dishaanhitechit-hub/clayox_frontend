import type { ReactNode } from "react";

export function PageHeader({ title, badge, description, actions }: {
  title: string; badge?: ReactNode; description?: ReactNode; actions?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-2xl font-bold tracking-tight break-words">{title}</h1>
          {badge}
        </div>
        {description && <div className="mt-1 text-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, description, actions, children }: {
  title?: string; description?: ReactNode; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <section className="mb-5 rounded-lg border border-line bg-surface">
      {title && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-bold">{title}</h2>
            {description && <div className="text-sm text-muted">{description}</div>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Label and value pairs of one record. */
export function Details({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
