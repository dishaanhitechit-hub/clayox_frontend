"use client";

import {
  Dialog, DialogBackdrop, DialogPanel, Menu, MenuButton, MenuItem, MenuItems,
} from "@headlessui/react";
import { ChevronDown, ChevronsUpDown, Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";

import { CompanySwitcher } from "@/components/company-switcher";
import { Logo } from "@/components/logo";
import { Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/contexts/auth-context";
import { useCompanyState } from "@/contexts/company-context";
import { cx } from "@/lib/cx";
import { isCurrent, visibleNavigation, type NavGroup } from "@/lib/navigation";
import { useInboxCount } from "@/modules/approvals/hooks";
import { session } from "@/services/session";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return (
    <div className="lg:pl-56">
      <a href="#content" className="sr-only z-50 rounded-md bg-surface px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to the content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-56 bg-menu lg:block"><Sidebar /></aside>
      <Dialog open={menuOpen} onClose={setMenuOpen} className="relative z-40 outline-none lg:hidden">
        <DialogBackdrop className="fixed inset-0 bg-ink/30" />
        <DialogPanel className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-menu">
          <button type="button" aria-label="Close menu" onClick={close}
            className="absolute top-3 right-3 rounded-md p-2 text-white/80"><X className="size-5" aria-hidden /></button>
          <Sidebar onFollow={close} />
        </DialogPanel>
      </Dialog>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 bg-menu px-4 text-white [--color-brand:#4b86bd] sm:px-6 lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)}
          className="-ml-2 rounded-md p-2"><MenuIcon className="size-5" aria-hidden /></button>
        <Logo />
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-4 pb-10 outline-none sm:px-6 lg:pt-6">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </main>
    </div>
  );
}

function Sidebar({ onFollow }: { onFollow?: () => void }) {
  // On the dark menu the grey and the accent colour are lighter.
  return (
    <div className="flex h-full flex-col px-3 text-white [--color-brand:#4b86bd] [--color-muted:#b9c6d2]">
      <Logo className="px-3 pt-5 pb-4" />
      <div className="pb-4 text-sm"><CompanySwitcher onChosen={onFollow} /></div>
      <Navigation onFollow={onFollow} />
      <div className="py-3"><AccountMenu onFollow={onFollow} /></div>
    </div>
  );
}

function Navigation({ onFollow }: { onFollow?: () => void }) {
  const { access } = useCompanyState();
  return (
    <nav aria-label="Main" className="-mx-3 grow space-y-5 overflow-y-auto px-3 py-1">
      {visibleNavigation(access).map((group) => (
        <NavigationGroup key={group.label ?? "main"} group={group} onFollow={onFollow} />
      ))}
    </nav>
  );
}

function NavigationGroup({ group, onFollow }: { group: NavGroup; onFollow?: () => void }) {
  const pathname = usePathname();
  const [toggled, setToggled] = useState<boolean | null>(null);
  // The group of the page on screen is open, until someone closes it.
  const open = !group.folded
    || (toggled ?? group.items.some((item) => isCurrent(item.href, pathname)));
  return (
    <div>
      {group.folded ? (
        <button type="button" aria-expanded={open} onClick={() => setToggled(!open)}
          className="flex min-h-10 w-full items-center justify-between rounded-md px-3 text-sm text-muted hover:text-white lg:min-h-8">
          {group.label}
          <ChevronDown aria-hidden className={cx("size-4 transition-transform", open && "rotate-180")} />
        </button>
      ) : group.label && <p className="mb-1 px-3 text-sm text-muted">{group.label}</p>}
      {open && (
        <ul>
          {group.items.map((item) => {
            const current = isCurrent(item.href, pathname);
            return (
              <li key={item.href}>
                <Link href={item.href} onClick={onFollow} aria-current={current ? "page" : undefined}
                  className={cx("flex min-h-10 items-center justify-between rounded-md px-3 lg:min-h-8",
                    current ? "bg-white/15 font-medium" : "hover:bg-white/8")}>
                  {item.label}
                  {item.href === "/approvals" && <InboxCount />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** How much is waiting for this person, in all companies. */
function InboxCount() {
  const total = useInboxCount();
  if (!total) return null;
  return (
    <span className="rounded-sm bg-brand px-1.5 text-sm font-semibold tabular-nums">
      {total}<span className="sr-only"> waiting</span>
    </span>
  );
}

function AccountMenu({ onFollow }: { onFollow?: () => void }) {
  const me = useMe();
  const toast = useToast();
  const item = "block w-full rounded px-3 py-2 text-left text-sm data-focus:bg-canvas";
  return (
    <Menu>
      <MenuButton className="flex min-h-10 w-full items-center justify-between gap-2 rounded-md px-3 text-left hover:bg-white/8" aria-label={`Account: ${me.full_name}`}>
        <span className="truncate">{me.full_name}</span>
        <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
      </MenuButton>
      <MenuItems anchor={{ to: "top start", gap: 4 }}
        className="z-50 w-(--button-width) min-w-50 rounded-md border border-line bg-surface p-1 shadow-lg outline-none">
        <p className="px-3 py-2 text-sm break-all text-muted">{me.email}</p>
        <MenuItem>
          <Link href="/profile" onClick={onFollow} className={item}>Your profile</Link>
        </MenuItem>
        <MenuItem>
          {/* If the server cannot be reached the cookie stays, so say so. */}
          <button type="button" className={item}
            onClick={() => { session.signOut().catch(toast.failed); }}>Sign out</button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
}
