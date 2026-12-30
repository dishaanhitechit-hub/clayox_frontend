"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cx } from "@/lib/cx";

/** Links between pages that belong together. */
export function Tabs({ label, items }: {
  label: string; items: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="mb-5 overflow-x-auto border-b border-line">
      <ul className="flex gap-1">
        {items.map(({ href, label: text }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}
              className={cx("block border-b-2 px-3 py-2.5 font-medium whitespace-nowrap",
                pathname === href ? "border-brand text-brand-dark"
                  : "border-transparent text-muted hover:text-ink")}>
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
