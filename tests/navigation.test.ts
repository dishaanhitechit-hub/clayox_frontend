import { describe, expect, it } from "vitest";

import { buildAccess, type MyPermissions } from "@/lib/access";
import { currentGroup, isCurrent, visibleNavigation } from "@/lib/navigation";

const mine = (change: Partial<MyPermissions> = {}): MyPermissions => ({
  is_super_admin: false, is_company_admin: false, company: [], projects: [], ...change,
});
const labels = (isSuperAdmin: boolean, permissions: MyPermissions | null) =>
  visibleNavigation(buildAccess(isSuperAdmin, permissions))
    .flatMap((group) => group.items.map((item) => item.label));

const MASTER = ["Products", "CC codes"];
/** What every member has, whatever their roles. */
const EVERYONE = ["Dashboard", "Approvals", "Projects", "Documents", ...MASTER];

const EVERYTHING = ["users.view", "users.create", "users.edit", "departments.create",
  "departments.edit", "projects.view", "projects.edit", "projects.configure"];

describe("menu", () => {
  it("is short for someone without roles", () => {
    expect(labels(false, mine())).toEqual([...EVERYONE]);
  });

  it("shows a part when a role allows it", () => {
    expect(labels(false, mine({ company: ["users.view"] })))
      .toEqual([...EVERYONE, "Users"]);
    expect(labels(false, mine({ company: ["departments.edit"] })))
      .toEqual([...EVERYONE, "Departments"]);
  });

  it("does not count project roles for company-wide parts", () => {
    expect(labels(false, mine({
      projects: [{ project_id: "p1", permissions: ["users.view", "projects.edit"] }],
    }))).toEqual([...EVERYONE]);
  });

  it("shows the company setup to a Company Admin, but not all companies", () => {
    expect(labels(false, mine({ is_company_admin: true, company: EVERYTHING }))).toEqual(
      [...EVERYONE, "Users", "Departments", "Roles", "Settings"],
    );
  });

  it("shows everything to a Super Admin in a company", () => {
    expect(labels(true, mine({ is_super_admin: true, company: EVERYTHING }))).toEqual(
      [...EVERYONE, "Users", "Departments", "Roles", "Settings", "Companies"],
    );
  });

  it("shows stock and trucks to the people who work with them", () => {
    expect(labels(false, mine({
      company: ["transport.create"],
      projects: [{ project_id: "p1", permissions: ["stock.view", "grns.view", "dispatches.view"] }],
    }))).toEqual(["Dashboard", "Approvals", "Projects", "Documents", "Stock",
      "Goods receipts (GRN)", "Dispatches", "Truck report", ...MASTER, "Trucks and drivers"]);
  });

  it("shows buying to someone who may do it in one project only", () => {
    expect(labels(false, mine({
      projects: [{ project_id: "p1", permissions: ["requisitions.view"] }],
    }))).toEqual(["Dashboard", "Approvals", "Projects", "Documents", "Overview", "Requisitions",
      ...MASTER]);
  });

  it("shows suppliers and approval setup only with the right to view them", () => {
    expect(labels(false, mine({ company: ["suppliers.view", "approvals.view"] })))
      .toEqual([...EVERYONE, "Suppliers", "Approval setup"]);
  });

  it("leaves out company parts while no company is chosen", () => {
    expect(labels(true, null)).toEqual(["Dashboard", "Approvals", "Companies"]);
    expect(labels(false, null)).toEqual(["Dashboard", "Approvals"]);
  });

  it("opens the module of the page on screen, and the first one for other pages", () => {
    const groups = visibleNavigation(buildAccess(false, mine()));
    expect(currentGroup(groups, "/documents/1")?.label).toBe("Projects");
    expect(currentGroup(groups, "/products/units")?.label).toBe("Master data");
    expect(currentGroup(groups, "/profile")?.label).toBe("Home");
  });

  it("marks the current part, also on its record pages", () => {
    expect(isCurrent("/projects", "/projects/1")).toBe(true);
    expect(isCurrent("/", "/projects")).toBe(false);
    expect(isCurrent("/roles", "/roles-old")).toBe(false);
  });
});

describe("project rights", () => {
  const access = buildAccess(false, mine({
    projects: [{ project_id: "a", permissions: ["projects.edit"] }],
  }));
  it("count only in their own project", () => {
    expect(access.canInProject("projects.edit", "a")).toBe(true);
    expect(access.canInProject("projects.edit", "b")).toBe(false);
    expect(access.can("projects.edit")).toBe(false);
  });
  it("include company-wide rights", () => {
    const wide = buildAccess(false, mine({ company: ["projects.edit"] }));
    expect(wide.canInProject("projects.edit", "any")).toBe(true);
  });
});
