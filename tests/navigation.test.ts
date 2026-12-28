import { describe, expect, it } from "vitest";

import { buildAccess, type MyPermissions } from "@/lib/access";
import { isCurrent, visibleNavigation } from "@/lib/navigation";

const mine = (change: Partial<MyPermissions> = {}): MyPermissions => ({
  is_super_admin: false, is_company_admin: false, company: [], projects: [], ...change,
});
const labels = (isSuperAdmin: boolean, permissions: MyPermissions | null) =>
  visibleNavigation(buildAccess(isSuperAdmin, permissions))
    .flatMap((group) => group.items.map((item) => item.label));

const EVERYTHING = ["users.view", "users.create", "users.edit", "departments.create",
  "departments.edit", "projects.view", "projects.edit", "projects.configure"];

describe("menu", () => {
  it("is short for someone without roles", () => {
    expect(labels(false, mine())).toEqual(["Dashboard", "Projects"]);
  });

  it("shows a part when a role allows it", () => {
    expect(labels(false, mine({ company: ["users.view"] })))
      .toEqual(["Dashboard", "Projects", "Users"]);
    expect(labels(false, mine({ company: ["departments.edit"] })))
      .toEqual(["Dashboard", "Projects", "Departments"]);
  });

  it("does not count project roles for company-wide parts", () => {
    expect(labels(false, mine({
      projects: [{ project_id: "p1", permissions: ["users.view", "projects.edit"] }],
    }))).toEqual(["Dashboard", "Projects"]);
  });

  it("shows the company setup to a Company Admin, but not all companies", () => {
    expect(labels(false, mine({ is_company_admin: true, company: EVERYTHING }))).toEqual(
      ["Dashboard", "Projects", "Users", "Departments", "Roles", "Settings"],
    );
  });

  it("shows everything to a Super Admin in a company", () => {
    expect(labels(true, mine({ is_super_admin: true, company: EVERYTHING }))).toEqual(
      ["Dashboard", "Projects", "Users", "Departments", "Roles", "Settings", "Companies"],
    );
  });

  it("leaves out company parts while no company is chosen", () => {
    expect(labels(true, null)).toEqual(["Dashboard", "Companies"]);
    expect(labels(false, null)).toEqual(["Dashboard"]);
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
