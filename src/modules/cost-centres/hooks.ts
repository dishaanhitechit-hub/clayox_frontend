"use client";

import { useCompanyMutation, useCompanyQuery, useReloadRecord } from "@/hooks/use-company-data";
import type { ListQuery, Schemas } from "@/types/common";

import * as api from "./api";

export const useCostCentres = (query: ListQuery & { project_id?: string }) => useCompanyQuery(
  "cost-centres", ["list", query], (id) => api.listCostCentres(id, query), { list: true },
);
export const useReloadCostCentre = (costCentreId: string) =>
  useReloadRecord("cost-centres", costCentreId, api.getCostCentre);
export const useCreateCostCentre = () =>
  useCompanyMutation(api.createCostCentre, ["cost-centres"]);
export const useUpdateCostCentre = (costCentreId: string) => useCompanyMutation(
  (id, body: Schemas["CostCentreUpdate"]) => api.updateCostCentre(id, costCentreId, body),
  ["cost-centres"],
);
export const useSetCostCentreActive = () => useCompanyMutation(
  (id, input: { costCentreId: string; active: boolean }) =>
    api.setCostCentreActive(id, input.costCentreId, input.active), ["cost-centres"],
);
