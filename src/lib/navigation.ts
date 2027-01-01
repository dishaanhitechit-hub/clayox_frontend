import {
  Boxes, Building, Building2, ChartColumn, CircleCheck, ClipboardList, FileText, FolderKanban,
  House, KeyRound, LayoutDashboard, Network, Package, PackageCheck, PackageMinus, Scale,
  Settings, ShoppingCart, SlidersHorizontal, Store, Tags, Truck, Users, Warehouse, Weight,
  Workflow, type LucideIcon, Contact, DoorOpen, Factory, MapPin,
} from "lucide-react";

import type { Access, Need } from "@/lib/access";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Any one of these is enough. */
  needs: Need[];
}

/** One module: an icon at the far left, with its own pages in the menu beside it. */
export interface NavGroup {
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    label: "Home",
    icon: House,
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard, needs: [] },
      // Approvals come from all companies of the person, so no company is needed.
      { href: "/approvals", label: "Approvals", icon: CircleCheck, needs: [] },
    ],
  },
  {
    label: "Projects",
    icon: FolderKanban,
    items: [
      { href: "/projects", label: "Projects", icon: FolderKanban, needs: ["member"] },
      // The API lists only documents this person may view, in any project.
      { href: "/documents", label: "Documents", icon: FileText, needs: ["member"] },
    ],
  },
  {
    label: "Procurement",
    icon: ShoppingCart,
    items: [
      {
        href: "/procurement", label: "Overview", icon: ChartColumn,
        needs: ["anywhere:requisitions.view", "anywhere:purchase_orders.view"],
      },
      {
        href: "/requisitions", label: "Requisitions", icon: ClipboardList,
        needs: ["anywhere:requisitions.view"],
      },
      {
        href: "/purchase-orders", label: "Purchase orders", icon: ShoppingCart,
        needs: ["anywhere:purchase_orders.view"],
      },
    ],
  },
  {
    label: "Inventory",
    icon: Warehouse,
    items: [
      { href: "/stock", label: "Stock", icon: Warehouse, needs: ["anywhere:stock.view"] },
      { href: "/grns", label: "Goods receipts (GRN)", icon: PackageCheck, needs: ["anywhere:grns.view"] },
      {
        href: "/goods-issues", label: "Goods issues (GIN)", icon: PackageMinus,
        needs: ["anywhere:goods_issues.view"],
      },
      {
        href: "/stock-adjustments", label: "Adjustments", icon: Scale,
        needs: ["anywhere:stock_adjustments.view"],
      },
    ],
  },
  {
    label: "Dispatch",
    icon: Truck,
    items: [
      { href: "/dispatches", label: "Dispatches", icon: MapPin, needs: ["anywhere:dispatches.view"] },
      {
        href: "/gate-entries", label: "Gate inward", icon: DoorOpen,
        needs: ["anywhere:gate_entries.view"],
      },
      {
        href: "/dispatch-report", label: "Truck report", icon: Weight,
        needs: ["anywhere:dispatches.view"],
      },
    ],
  },
  {
    label: "Master data",
    icon: Boxes,
    items: [
      // Every member may see products and the CC codes they can use.
      { href: "/products", label: "Products", icon: Package, needs: ["member"] },
      { href: "/cost-centres", label: "CC codes", icon: Tags, needs: ["member"] },
      { href: "/suppliers", label: "Suppliers", icon: Factory, needs: ["suppliers.view"] },
      { href: "/customers", label: "Customers", icon: Contact, needs: ["customers.view"] },
      {
        href: "/stores", label: "Stores", icon: Store,
        needs: ["stock_locations.create", "stock_locations.edit"],
      },
      {
        href: "/transport", label: "Trucks and drivers", icon: Truck,
        needs: ["transport.view", "transport.create", "transport.edit"],
      },
    ],
  },
  {
    label: "Company setup",
    icon: SlidersHorizontal,
    items: [
      { href: "/users", label: "Users", icon: Users, needs: ["users.view"] },
      {
        href: "/departments", label: "Departments", icon: Network,
        needs: ["departments.create", "departments.edit"],
      },
      { href: "/roles", label: "Roles", icon: KeyRound, needs: ["company-admin"] },
      {
        href: "/approval-setup", label: "Approval setup", icon: Workflow,
        needs: ["approvals.view"],
      },
      { href: "/settings", label: "Settings", icon: Settings, needs: ["company-admin"] },
    ],
  },
  {
    label: "Clayox",
    icon: Building2,
    items: [
      { href: "/companies", label: "Companies", icon: Building, needs: ["super-admin"] },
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

/** Where a module opens: its first page that this person may see. */
export const groupHref = (group: NavGroup) => group.items[0]?.href ?? "/";

/** The module of the page on screen. Pages outside the menu, such as the profile, show the first. */
export function currentGroup(groups: NavGroup[], pathname: string): NavGroup | undefined {
  return groups.find((group) => group.items.some((item) => isCurrent(item.href, pathname)))
    ?? groups[0];
}

export function isCurrent(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
