import type { Access, Need } from "@/lib/access";

export interface NavItem {
  href: string;
  label: string;
  /** Any one of these is enough. */
  needs: Need[];
}

export interface NavGroup {
  label: string | null;
  /** Closed at first, because it is needed less often. */
  folded?: boolean;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { href: "/", label: "Dashboard", needs: [] },
      // Approvals come from all companies of the person, so no company is needed.
      { href: "/approvals", label: "Approvals", needs: [] },
      { href: "/projects", label: "Projects", needs: ["member"] },
      // The API lists only documents this person may view, in any project.
      { href: "/documents", label: "Documents", needs: ["member"] },
    ],
  },
  {
    label: "Procurement",
    items: [
      {
        href: "/procurement", label: "Overview",
        needs: ["anywhere:requisitions.view", "anywhere:purchase_orders.view"],
      },
      {
        href: "/requisitions", label: "Requisitions",
        needs: ["anywhere:requisitions.view"],
      },
      {
        href: "/purchase-orders", label: "Purchase orders",
        needs: ["anywhere:purchase_orders.view"],
      },
    ],
  },
  {
    label: "Master data",
    folded: true,
    items: [
      // Every member may see products and the CC codes they can use.
      { href: "/products", label: "Products", needs: ["member"] },
      { href: "/cost-centres", label: "CC codes", needs: ["member"] },
      { href: "/suppliers", label: "Suppliers", needs: ["suppliers.view"] },
    ],
  },
  {
    label: "Company setup",
    folded: true,
    items: [
      { href: "/users", label: "Users", needs: ["users.view"] },
      {
        href: "/departments", label: "Departments",
        needs: ["departments.create", "departments.edit"],
      },
      { href: "/roles", label: "Roles", needs: ["company-admin"] },
      {
        href: "/approval-setup", label: "Approval setup",
        needs: ["approvals.view"],
      },
      { href: "/settings", label: "Settings", needs: ["company-admin"] },
    ],
  },
  {
    label: "Clayox",
    items: [
      { href: "/companies", label: "Companies", needs: ["super-admin"] },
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
