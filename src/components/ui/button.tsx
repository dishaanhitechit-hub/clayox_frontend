import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cx } from "@/lib/cx";

const BASE = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md py-1.5 lg:min-h-9 "
  + "text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55";

const STYLES = {
  primary: "px-3.5 border border-brand-dark bg-linear-to-b from-[#35628f] to-brand text-white hover:to-brand-dark",
  secondary: "px-3.5 border border-field bg-linear-to-b from-input to-canvas text-ink hover:to-head",
  danger: "px-3.5 bg-danger text-white hover:bg-danger/90",
  quiet: "px-2 first:-ml-2 last:-mr-2 text-muted hover:bg-canvas hover:text-ink",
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
