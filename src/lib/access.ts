/**
 * What to show this person. Convenience only: the API checks every request
 * again, so nothing here protects anything.
 */
import type { Loaded, Schemas } from "@/types/common";

export type MyPermissions = Loaded<Schemas["MyPermissions"]>;

/** What a page or menu item needs: a permission key, or one of these. */
export type Need = "member" | "company-admin" | "super-admin" | `${string}.${string}`
  | `anywhere:${string}.${string}`;

export interface Access {
  isSuperAdmin: boolean;
  /** Company Admin of the selected company, or Super Admin. */
  isAdmin: boolean;
  /** Allowed in the whole company. */
  can: (permission: string) => boolean;
  /** Allowed in the whole company or in this project. */
  canInProject: (permission: string, projectId: string) => boolean;
  /** Allowed in the whole company or in at least one project. */
  canAnywhere: (permission: string) => boolean;
  /** Some role lets this person approve something. */
  approves: boolean;
  has: (need: Need) => boolean;
}

/** mine: null while no company is selected. */
export function buildAccess(isSuperAdmin: boolean, mine: MyPermissions | null): Access {
  const company = new Set(mine?.company);
  const projects = new Map(
    mine?.projects.map((item) => [item.project_id, new Set(item.permissions)]),
  );
  const isAdmin = mine !== null && (isSuperAdmin || mine.is_company_admin);
  const can = (permission: string) => company.has(permission);
  const canAnywhere = (permission: string) =>
    can(permission) || [...projects.values()].some((keys) => keys.has(permission));
  return {
    isSuperAdmin,
    isAdmin,
    can,
    canInProject: (permission, projectId) =>
      can(permission) || (projects.get(projectId)?.has(permission) ?? false),
    canAnywhere,
    approves: [company, ...projects.values()]
      .some((keys) => [...keys].some((key) => key.endsWith(".approve"))),
    has: (need) => {
      if (need.startsWith("anywhere:")) return canAnywhere(need.slice("anywhere:".length));
      if (need === "super-admin") return isSuperAdmin;
      if (need === "member") return mine !== null;
      if (need === "company-admin") return isAdmin;
      return can(need);
    },
  };
}
