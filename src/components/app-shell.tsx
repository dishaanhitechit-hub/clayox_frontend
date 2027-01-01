"use client";

import {
  Dialog, DialogBackdrop, DialogPanel, Menu, MenuButton, MenuItem, MenuItems,
} from "@headlessui/react";
import { Bell, Check, ChevronDown, ChevronsUpDown, Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";

import { CompanySwitcher } from "@/components/company-switcher";
import { Logo, LogoMark } from "@/components/logo";
import { Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/contexts/auth-context";
import { useCompanyState } from "@/contexts/company-context";
import { cx } from "@/lib/cx";
import {
  currentGroup, groupHref, isCurrent, visibleNavigation, type NavGroup, type NavItem,
} from "@/lib/navigation";
import { useInboxCount } from "@/modules/approvals/hooks";
import { session } from "@/services/session";

const MENU_ITEM = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm data-focus:bg-canvas";
const MENU_PANEL = "z-50 rounded-lg border border-line bg-surface p-1 shadow-lg outline-none";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  return (
    <div className="lg:pl-70">
      <a href="#content" className="sr-only z-50 rounded-md bg-surface px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to the content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-70 bg-menu lg:flex">
        <Rail />
        <ModuleMenu />
      </aside>
      <Dialog open={menuOpen} onClose={setMenuOpen} className="relative z-40 outline-none lg:hidden">
        <DialogBackdrop className="fixed inset-0 bg-ink/30" />
        <DialogPanel className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-menu">
          <button type="button" aria-label="Close menu" onClick={close}
            className="absolute top-3 right-3 rounded-md p-2 text-muted hover:bg-line"><X className="size-5" aria-hidden /></button>
          <PhoneMenu onFollow={close} />
        </DialogPanel>
      </Dialog>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-menu px-4 sm:px-6 lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)}
          className="-ml-2 rounded-md p-2"><MenuIcon className="size-5" aria-hidden /></button>
        <Logo />
      </header>
      <main id="content" tabIndex={-1} className="px-4 pt-4 pb-10 outline-none sm:px-6 lg:pt-6">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </main>
    </div>
  );
}

function useNavigation() {
  const { access } = useCompanyState();
  const pathname = usePathname();
  const groups = visibleNavigation(access);
  return { pathname, groups, current: currentGroup(groups, pathname) };
}

/** The modules, as icons at the far left. */
function Rail() {
  const { groups, current } = useNavigation();
  const waiting = useInboxCount();
  return (
    <div className="flex w-14 shrink-0 flex-col items-center border-r border-line py-3">
      <Link href="/" aria-label="Clayox, to the dashboard" className="rounded-lg">
        <LogoMark className="size-8" />
      </Link>
      <div className="mt-3 w-full border-t border-line px-2 pt-3 pb-3">
        <RailLink href="/approvals" label={waiting ? `Approvals, ${waiting} waiting` : "Approvals"}>
          <Bell className="size-4.5" aria-hidden />
          {Boolean(waiting) && (
            <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-danger ring-2 ring-menu" />
          )}
        </RailLink>
      </div>
      <nav aria-label="Modules" className="w-full grow border-t border-line px-2 pt-3">
        <ul className="space-y-1.5">
          {groups.map((group) => (
            <li key={group.label}>
              <RailLink href={groupHref(group)} label={group.label} current={group === current}>
                <group.icon className="size-4.5" aria-hidden />
              </RailLink>
            </li>
          ))}
        </ul>
      </nav>
      <AccountMenu small />
    </div>
  );
}

function RailLink({ href, label, current = false, children }: {
  href: string; label: string; current?: boolean; children: ReactNode;
}) {
  return (
    <Link href={href} aria-label={label} aria-current={current ? "true" : undefined}
      className={cx("group relative mx-auto flex size-10 items-center justify-center rounded-lg",
        current ? "bg-surface text-ink shadow-sm ring-1 ring-line" : "text-muted hover:bg-line hover:text-ink")}>
      {children}
      <span aria-hidden className="pointer-events-none absolute left-full z-50 ml-2 hidden rounded-md bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-white group-hover:block group-focus-visible:block">
        {label}
      </span>
    </Link>
  );
}

/** The pages of the module on screen. */
function ModuleMenu() {
  const { pathname, groups, current } = useNavigation();
  if (!current) return null;
  return (
    <div className="flex min-w-0 grow flex-col border-r border-line px-2">
      <div className="flex h-14 shrink-0 items-center"><ModulePicker groups={groups} current={current} /></div>
      <div className="pb-3 text-sm"><CompanySwitcher /></div>
      <nav aria-label={current.label} className="-mx-2 grow overflow-y-auto px-2 py-1">
        <Items items={current.items} pathname={pathname} />
      </nav>
    </div>
  );
}

/** The same modules as the icons, by name. */
function ModulePicker({ groups, current }: { groups: NavGroup[]; current: NavGroup }) {
  return (
    <Menu>
      <MenuButton aria-label={`Module: ${current.label}`}
        className="flex min-h-9 w-full items-center justify-between rounded-md px-2.5 text-left font-semibold hover:bg-line">
        {current.label}
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </MenuButton>
      <MenuItems anchor={{ to: "bottom start", gap: 4 }} className={cx(MENU_PANEL, "w-(--button-width)")}>
        {groups.map((group) => (
          <MenuItem key={group.label}>
            <Link href={groupHref(group)} className={MENU_ITEM}>
              <group.icon className="size-4 text-muted" aria-hidden />
              <span className="grow">{group.label}</span>
              {group === current && <Check className="size-4" aria-hidden />}
            </Link>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}

/** On a phone there is no room for icons beside the menu, so it lists every module. */
function PhoneMenu({ onFollow }: { onFollow: () => void }) {
  const { pathname, groups } = useNavigation();
  return (
    <div className="flex h-full flex-col px-3">
      <Logo className="px-2.5 pt-5 pb-4" />
      <div className="pb-4 text-sm"><CompanySwitcher onChosen={onFollow} /></div>
      <nav aria-label="Main" className="-mx-3 grow space-y-5 overflow-y-auto px-3 py-1">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-1 px-2.5 text-sm text-muted">{group.label}</p>
            <Items items={group.items} pathname={pathname} onFollow={onFollow} />
          </div>
        ))}
      </nav>
      <div className="py-3"><AccountMenu onFollow={onFollow} /></div>
    </div>
  );
}

function Items({ items, pathname, onFollow }: {
  items: NavItem[]; pathname: string; onFollow?: () => void;
}) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const current = isCurrent(item.href, pathname);
        return (
          <li key={item.href}>
            <Link href={item.href} onClick={onFollow} aria-current={current ? "page" : undefined}
              className={cx("flex min-h-10 items-center gap-2.5 rounded-md px-2.5 lg:min-h-8",
                current ? "bg-surface shadow-sm ring-1 ring-line" : "text-muted hover:bg-line hover:text-ink")}>
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span className="grow">{item.label}</span>
              {item.href === "/approvals" && <InboxCount />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** How much is waiting for this person, in all companies. */
function InboxCount() {
  const total = useInboxCount();
  if (!total) return null;
  return (
    <span className="rounded-full bg-ink px-1.5 text-xs leading-5 font-medium text-white tabular-nums">
      {total}<span className="sr-only"> waiting</span>
    </span>
  );
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : ""]
    .map((word) => [...(word ?? "")][0] ?? "").join("").toUpperCase();
};

/** small: only the initials, under the icons. */
function AccountMenu({ small = false, onFollow }: { small?: boolean; onFollow?: () => void }) {
  const me = useMe();
  const toast = useToast();
  return (
    <Menu>
      <MenuButton aria-label={`Account: ${me.full_name}`}
        className={cx("flex items-center rounded-lg hover:bg-line",
          small ? "size-10 justify-center" : "min-h-10 w-full gap-2.5 px-2 text-left")}>
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark">
          {initials(me.full_name)}
        </span>
        {!small && (
          <>
            <span className="grow truncate">{me.full_name}</span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
          </>
        )}
      </MenuButton>
      <MenuItems anchor={{ to: small ? "right end" : "top start", gap: 4 }} className={cx(MENU_PANEL, "w-60")}>
        <div className="px-3 py-2 text-sm">
          <p className="font-medium break-words">{me.full_name}</p>
          <p className="break-all text-muted">{me.email}</p>
        </div>
        <MenuItem>
          <Link href="/profile" onClick={onFollow} className={MENU_ITEM}>Your profile</Link>
        </MenuItem>
        <MenuItem>
          {/* If the server cannot be reached the cookie stays, so say so. */}
          <button type="button" className={MENU_ITEM}
            onClick={() => { session.signOut().catch(toast.failed); }}>Sign out</button>
        </MenuItem>
      </MenuItems>
    </Menu>
  );
}
