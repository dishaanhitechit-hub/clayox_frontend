"use client";

import { CircleAlert, Inbox, Lock, SearchX } from "lucide-react";
import type { ReactNode } from "react";

import { Button, ButtonLink, Spinner } from "@/components/ui/button";
import { cx } from "@/lib/cx";
import { ApiError, messageOf } from "@/services/api-error";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 px-4 py-14 text-muted">
      <Spinner /> {label}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: {
  icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span className="mb-3 text-field" aria-hidden>{icon ?? <Inbox className="size-7" />}</span>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-muted">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NoAccess() {
  return (
    <EmptyState icon={<Lock className="size-7" />} title="You do not have access to this"
      action={<ButtonLink href="/">Go to the dashboard</ButtonLink>}>
      Your role in this company does not include it. If you need it, ask your Company Admin.
    </EmptyState>
  );
}

/** For data that could not be loaded. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  if (error instanceof ApiError && error.status === 403) return <NoAccess />;
  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState icon={<SearchX className="size-7" />} title="Not found"
        action={<ButtonLink href="/">Go to the dashboard</ButtonLink>}>
        It does not exist, or it belongs to another company or project.
      </EmptyState>
    );
  }
  return (
    <div role="alert">
      <EmptyState icon={<CircleAlert className="size-7 text-danger" />} title="This could not be loaded"
        action={onRetry && <Button onClick={onRetry}>Try again</Button>}>
        {messageOf(error)}
        {error instanceof ApiError && error.status >= 500 && error.correlationId && (
          <p className="mt-1">Reference: {error.correlationId}</p>
        )}
      </EmptyState>
    </div>
  );
}

const ALERTS = {
  danger: "border-danger/30 bg-danger-soft text-danger",
  warn: "border-warn/30 bg-warn-soft text-warn",
  info: "border-brand/25 bg-brand-soft text-brand-dark",
};

export function Alert({ tone = "danger", children, className }: {
  tone?: keyof typeof ALERTS; children: ReactNode; className?: string;
}) {
  return (
    <div role={tone === "info" ? "note" : "alert"}
      className={cx("rounded-md border px-3.5 py-2.5 text-sm", ALERTS[tone], className)}>
      {children}
    </div>
  );
}
