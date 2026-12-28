import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cx } from "@/lib/cx";

const BASE = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3.5 py-2 "
  + "text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55";

const STYLES = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-line bg-surface text-ink hover:bg-canvas",
  danger: "bg-danger text-white hover:bg-danger/90",
  quiet: "text-brand hover:bg-brand-soft",
};

interface Look {
  look?: keyof typeof STYLES;
  icon?: ReactNode;
}

export function Button({
  look = "secondary", icon, busy = false, disabled, className, children, type = "button", ...rest
}: ComponentProps<"button"> & Look & { busy?: boolean }) {
  return (
    <button {...rest} type={type} disabled={disabled || busy} aria-busy={busy || undefined}
      className={cx(BASE, STYLES[look], className)}>
      {busy ? <Spinner /> : icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  look = "secondary", icon, className, children, ...rest
}: ComponentProps<typeof Link> & Look) {
  return (
    <Link {...rest} className={cx(BASE, STYLES[look], className)}>{icon}{children}</Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cx(
      "size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className,
    )} />
  );
}
