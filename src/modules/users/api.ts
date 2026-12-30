import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

export type User = Loaded<Schemas["UserOutput"],
  "phone" | "job_title" | "department_id" | "department_name" | "reports_to_user_id"
  | "reports_to_name">;
export type PasswordLink = Loaded<Schemas["PasswordLink"]>;
/** password_link is null when the account already has a password. */
export interface UserCreated { user: User; password_link: PasswordLink | null }
export type Assignment = Loaded<Schemas["AssignmentOutput"], "project_id">;
export interface Assignments { assignments: Assignment[]; row_version: number }

const inUser = (companyId: string, userId: string) => ({
  headers: inCompany(companyId), params: { path: { user_id: userId } },
});

export const listUsers = (companyId: string, query: ListQuery) =>
  page<User>(api.GET("/api/users", { headers: inCompany(companyId), params: { query } }));

export const getUser = (companyId: string, userId: string) =>
  one<User>(api.GET("/api/users/{user_id}", inUser(companyId, userId)));

export const createUser = (companyId: string, body: Schemas["UserCreate"]) =>
  one<UserCreated>(api.POST("/api/users", { headers: inCompany(companyId), body }));

export const updateUser = (companyId: string, userId: string, body: Schemas["UserUpdate"]) =>
  one<User>(api.PUT("/api/users/{user_id}", { ...inUser(companyId, userId), body }));

export const setUserActive = (companyId: string, userId: string, active: boolean) =>
  one<User>(active
    ? api.POST("/api/users/{user_id}/activate", inUser(companyId, userId))
    : api.POST("/api/users/{user_id}/deactivate", inUser(companyId, userId)));

export const setUserLocked = (companyId: string, userId: string, locked: boolean) =>
  one<unknown>(locked
    ? api.POST("/api/users/{user_id}/lock", inUser(companyId, userId))
    : api.POST("/api/users/{user_id}/unlock", inUser(companyId, userId)));

export const createPasswordLink = (companyId: string, userId: string) =>
  one<PasswordLink>(api.POST("/api/users/{user_id}/password-link", inUser(companyId, userId)));

export const getAssignments = (companyId: string, userId: string) =>
  one<Assignments>(api.GET("/api/users/{user_id}/assignments", inUser(companyId, userId)));

export const setAssignments = (
  companyId: string, userId: string, body: Schemas["AssignmentsInput"],
) => one<Assignments>(
  api.PUT("/api/users/{user_id}/assignments", { ...inUser(companyId, userId), body }),
);

export const userOption = (user: User): Option =>
  ({ value: user.id, label: user.full_name, hint: user.email });

/** For pickers: active people whose account is not locked. */
export async function userOptions(companyId: string, q: string): Promise<Option[]> {
  const { rows } = await listUsers(companyId, { q: q || undefined, is_active: true });
  return rows.filter((user) => !user.is_locked).map(userOption);
}
