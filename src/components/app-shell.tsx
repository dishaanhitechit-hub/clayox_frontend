"use client";

import {
  Dialog, DialogBackdrop, DialogPanel, Menu, MenuButton, MenuItem, MenuItems,
} from "@headlessui/react";
import {
  Boxes, Building2, ChartColumn, ChevronDown, ClipboardList, FileText, FolderKanban, Inbox,
  LayoutDashboard, LogOut, Menu as MenuIcon, Network, Settings, ShieldCheck, ShoppingCart, Tags,
  Truck, UserRound, Users, Workflow, X, type LucideIcon,
} from "lucide-react";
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
import { isCurrent, visibleNavigation, type NavItem } from "@/lib/navigation";
import { useInboxCount } from "@/modules/approvals/hooks";
import { session } from "@/services/session";

const ICONS: Record<NavItem["icon"], LucideIcon> = {
  dashboard: LayoutDashboard, projects: FolderKanban, documents: FileText, departments: Network, users: Users,
  approvals: Inbox, procurement: ChartColumn, requisitions: ClipboardList, orders: ShoppingCart,
  products: Boxes, "cost-centres": Tags, suppliers: Truck, "approval-setup": Workflow,
  roles: ShieldCheck, settings: Settings, companies: Building2,
};

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="lg:pl-60">
      <a href="#content" className="sr-only z-50 rounded-md bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to the content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 overflow-y-auto border-r border-line bg-surface px-3 py-4 lg:block">
        <Logo className="mb-6 px-3 text-lg" />
        <Navigation />
      </aside>
      <Dialog open={menuOpen} onClose={setMenuOpen} className="relative z-40 outline-none lg:hidden">
        <DialogBackdrop className="fixed inset-0 bg-ink/45" />
        <DialogPanel className="fixed inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-surface px-3 py-4 shadow-xl">
          <div className="mb-6 flex items-center justify-between px-3">
            <Logo className="text-lg" />
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}
              className="-m-2 rounded-md p-2 text-muted"><X className="size-5" aria-hidden /></button>
          </div>
          <Navigation onFollow={() => setMenuOpen(false)} />
        </DialogPanel>
      </Dialog>

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)}
          className="-ml-2 rounded-md p-2 lg:hidden"><MenuIcon className="size-5" aria-hidden /></button>
        <div className="min-w-0 max-w-sm grow"><CompanySwitcher /></div>
        <div className="ml-auto shrink-0"><AccountMenu /></div>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none sm:px-6">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </main>
    </div>
  );
}

function Navigation({ onFollow }: { onFollow?: () => void }) {
  const { access } = useCompanyState();
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      {visibleNavigation(access).map((group) => (
        <div key={group.label ?? "main"} className="mb-5">
          {group.label && <p className="mb-1 px-3 text-sm text-muted">{group.label}</p>}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = ICONS[item.icon];
              const current = isCurrent(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={onFollow} aria-current={current ? "page" : undefined}
                    className={cx("flex min-h-10 items-center gap-3 rounded-md px-3 font-medium",
                      current ? "bg-brand-soft text-brand-dark" : "hover:bg-canvas")}>
                    <Icon className={cx("size-4.5", current ? "text-brand" : "text-muted")} aria-hidden />
                    {item.label}
                    {item.icon === "approvals" && <InboxCount />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** How much is waiting for this person, in all companies. */
function InboxCount() {
  const total = useInboxCount();
  if (!total) return null;
  return (
    <span className="ml-auto rounded-full bg-brand px-2 text-xs leading-5 font-semibold text-white tabular-nums">
      {total}<span className="sr-only"> waiting</span>
    </span>
  );
}

function AccountMenu() {
  const me = useMe();
  const toast = useToast();
  const item = "flex w-full items-center gap-2.5 rounded px-3 py-2 text-left data-focus:bg-brand-soft";
  return (
    <Menu>
      <MenuButton className="flex min-h-10 items-center gap-2 rounded-md px-2 font-medium hover:bg-canvas" aria-label={`Account: ${me.full_name}`}>
        <UserRound className="size-5 text-muted" aria-hidden />
        <span className="hidden max-w-40 truncate sm:block">{me.full_name}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </MenuButton>
      <MenuItems anchor={{ to: "bottom end", gap: 6 }}
        className="z-30 w-60 rounded-lg border border-line bg-surface p-1.5 shadow-lg outline-none">
        <div className="border-b border-line px-3 pt-1 pb-2 text-sm">
          <p className="font-semibold">{me.full_name}</p>
          <p className="break-all text-muted">{me.email}</p>
        </div>
        <MenuItem>
          <Link href="/profile" className={cx(item, "mt-1.5")}>
            <UserRound className="size-4 text-muted" aria-hidden /> Your profile
          </Link>
        </MenuItem>
        <MenuItem>
          {/* If the server cannot be reached the cookie stays, so say so. */}
          <button type="button" className={item}
            onClick={() => { session.signOut().catch(toast.failed); }}>
            <LogOut className="size-4 text-muted" aria-hidden /> Sign out
          </button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
}
