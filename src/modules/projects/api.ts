import type { User } from "@/modules/users/api";
import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export type Project = Loaded<Schemas["ProjectOutput"],
  "description" | "location" | "start_date" | "end_date">;

const inProject = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { project_id: id } },
});

export const listProjects = (companyId: string, query: ListQuery) =>
  page<Project>(api.GET("/api/projects", { headers: inCompany(companyId), params: { query } }));

export const getProject = (companyId: string, id: string) =>
  one<Project>(api.GET("/api/projects/{project_id}", inProject(companyId, id)));

export const createProject = (companyId: string, body: Schemas["ProjectCreate"]) =>
  one<Project>(api.POST("/api/projects", { headers: inCompany(companyId), body }));

export const updateProject = (companyId: string, id: string, body: Schemas["ProjectUpdate"]) =>
  one<Project>(api.PUT("/api/projects/{project_id}", { ...inProject(companyId, id), body }));

export const setProjectActive = (companyId: string, id: string, active: boolean) =>
  one<Project>(active
    ? api.POST("/api/projects/{project_id}/activate", inProject(companyId, id))
    : api.POST("/api/projects/{project_id}/deactivate", inProject(companyId, id)));

/** Not paged by the API. */
export const listMembers = (companyId: string, id: string) =>
  one<User[]>(api.GET("/api/projects/{project_id}/members", inProject(companyId, id)));

export const addMember = (companyId: string, id: string, userId: string) =>
  one<User>(api.POST("/api/projects/{project_id}/members", {
    ...inProject(companyId, id), body: { user_id: userId },
  }));

export const removeMember = (companyId: string, id: string, userId: string) =>
  one<unknown>(api.DELETE("/api/projects/{project_id}/members/{user_id}", {
    headers: inCompany(companyId), params: { path: { project_id: id, user_id: userId } },
  }));

/** People who can still be added. Works without the right to see all users. */
export async function availableMemberOptions(
  companyId: string, id: string, q: string,
): Promise<Option[]> {
  const { rows } = await page<Loaded<Schemas["ColleagueOutput"], "job_title" | "department_name">>(
    api.GET("/api/projects/{project_id}/available-members", {
      headers: inCompany(companyId),
      params: { path: { project_id: id }, query: { q: q || undefined } },
    }),
  );
  return rows.map((row) => ({ value: row.id, label: row.full_name, hint: row.email }));
}

export async function projectOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listProjects(companyId, { q: q || undefined, is_active: true });
  return rows.map((row) => ({ value: row.id, label: row.name, hint: row.code }));
}
