import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

/** No project: every project can use it. No budget: none set, or no right to see it. */
export type CostCentre = Loaded<Schemas["CostCentreOutput"],
  "description" | "project_id" | "project_code" | "budget">;

const inCostCentre = (companyId: string, id: string) => ({
  headers: inCompany(companyId), params: { path: { cost_centre_id: id } },
});

export const listCostCentres = (companyId: string, query: ListQuery & {
  project_id?: string; include_company_wide?: boolean;
}) => page<CostCentre>(
  api.GET("/api/cost-centres", { headers: inCompany(companyId), params: { query } }),
);

export const getCostCentre = (companyId: string, id: string) =>
  one<CostCentre>(api.GET("/api/cost-centres/{cost_centre_id}", inCostCentre(companyId, id)));

export const createCostCentre = (companyId: string, body: Schemas["CostCentreCreate"]) =>
  one<CostCentre>(api.POST("/api/cost-centres", { headers: inCompany(companyId), body }));

export const updateCostCentre = (
  companyId: string, id: string, body: Schemas["CostCentreUpdate"],
) => one<CostCentre>(
  api.PUT("/api/cost-centres/{cost_centre_id}", { ...inCostCentre(companyId, id), body }),
);

export const setCostCentreActive = (companyId: string, id: string, active: boolean) =>
  one<CostCentre>(active
    ? api.POST("/api/cost-centres/{cost_centre_id}/activate", inCostCentre(companyId, id))
    : api.POST("/api/cost-centres/{cost_centre_id}/deactivate", inCostCentre(companyId, id)));

/** The ones a document of this project can use. */
export async function costCentreOptions(
  companyId: string, projectId: string, q: string,
): Promise<Option[]> {
  const { rows } = await listCostCentres(companyId, {
    q: q || undefined, is_active: true, project_id: projectId, include_company_wide: true,
  });
  return rows.map((row) => ({ value: row.id, label: row.code, hint: row.name }));
}
