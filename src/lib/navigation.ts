import type { Access, Need } from "@/lib/access";

export interface NavItem {
  href: string;
  label: string;
  icon: "dashboard" | "projects" | "documents" | "departments" | "users" | "roles" | "settings" | "companies";
  /** Any one of these is enough. */
  needs: Need[];
}

export interface NavGroup {
  label: string | null;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { href: "/", label: "Dashboard", icon: "dashboard", needs: [] },
      { href: "/projects", label: "Projects", icon: "projects", needs: ["member"] },
      // The API lists only documents this person may view, in any project.
      { href: "/documents", label: "Documents", icon: "documents", needs: ["member"] },
    ],
  },
  {
    label: "Company setup",
    items: [
      { href: "/users", label: "Users", icon: "users", needs: ["users.view"] },
      {
        href: "/departments", label: "Departments", icon: "departments",
        needs: ["departments.create", "departments.edit"],
      },
      { href: "/roles", label: "Roles", icon: "roles", needs: ["company-admin"] },
      { href: "/settings", label: "Settings", icon: "settings", needs: ["company-admin"] },
    ],
  },
  {
    label: "Clayox",
    items: [
      { href: "/companies", label: "Companies", icon: "companies", needs: ["super-admin"] },
    ],
  },
];

export function visibleNavigation(access: Access): NavGroup[] {
  return GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => item.needs.length === 0 || item.needs.some((need) => access.has(need)),
    ),
  })).filter((group) => group.items.length > 0);
}

export function isCurrent(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
