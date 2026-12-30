import type { Access, Need } from "@/lib/access";

export interface NavItem {
  href: string;
  label: string;
  icon: "dashboard" | "approvals" | "projects" | "documents" | "procurement" | "requisitions"
    | "orders" | "products" | "cost-centres" | "suppliers" | "departments" | "users" | "roles"
    | "approval-setup" | "settings" | "companies";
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
      // Approvals come from all companies of the person, so no company is needed.
      { href: "/approvals", label: "Approvals", icon: "approvals", needs: [] },
      { href: "/projects", label: "Projects", icon: "projects", needs: ["member"] },
      // The API lists only documents this person may view, in any project.
      { href: "/documents", label: "Documents", icon: "documents", needs: ["member"] },
    ],
  },
  {
    label: "Procurement",
    items: [
      {
        href: "/procurement", label: "Overview", icon: "procurement",
        needs: ["anywhere:requisitions.view", "anywhere:purchase_orders.view"],
      },
      {
        href: "/requisitions", label: "Requisitions", icon: "requisitions",
        needs: ["anywhere:requisitions.view"],
      },
      {
        href: "/purchase-orders", label: "Purchase orders", icon: "orders",
        needs: ["anywhere:purchase_orders.view"],
      },
    ],
  },
  {
    label: "Master data",
    items: [
      // Every member may see products and the CC codes they can use.
      { href: "/products", label: "Products", icon: "products", needs: ["member"] },
      { href: "/cost-centres", label: "CC codes", icon: "cost-centres", needs: ["member"] },
      { href: "/suppliers", label: "Suppliers", icon: "suppliers", needs: ["suppliers.view"] },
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
      {
        href: "/approval-setup", label: "Approval setup", icon: "approval-setup",
        needs: ["approvals.view"],
      },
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
