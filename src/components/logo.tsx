import { cx } from "@/lib/cx";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 24 24" className="size-[1.4em] shrink-0" aria-hidden>
        <rect width="24" height="24" rx="5" className="fill-brand" />
        <path d="M16.5 8.6A5.4 5.4 0 1 0 16.5 15.4" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      Clayox
    </span>
  );
}
