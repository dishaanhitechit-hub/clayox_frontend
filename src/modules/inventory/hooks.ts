"use client";

import {
  DOCUMENT_AREAS, useCompanyMutation, useCompanyQuery, useReloadRecord, type Area,
} from "@/hooks/use-company-data";
import type { DocumentRecord } from "@/modules/documents/api";
import type { ListQuery, Page } from "@/types/common";

import * as api from "./api";

/** The same seven calls for every kind of stock document. */
function documentHooks<Row, Filter, Loaded extends { document: DocumentRecord }, New, Changed>(
  area: Area, calls: {
    list: (companyId: string, query: Filter) => Promise<Page<Row>>;
    get: (companyId: string, id: string) => Promise<Loaded>;
    create: (companyId: string, key: string, body: New) => Promise<Loaded>;
    update: (companyId: string, id: string, body: Changed) => Promise<Loaded>;
    act: (companyId: string, id: string, input: api.ActInput) => Promise<Loaded>;
  },
) {
  return {
    useList: (query: Filter) => useCompanyQuery(
      area, ["list", query], (id) => calls.list(id, query), { list: true }),
    useOne: (rowId: string) =>
      useCompanyQuery(area, ["one", rowId], (id) => calls.get(id, rowId)),
    useReload: (rowId: string) => useReloadRecord(area, rowId, calls.get),
    useCreate: () => useCompanyMutation(
      (id, { key, body }: { key: string; body: New }) => calls.create(id, key, body),
      DOCUMENT_AREAS),
    useUpdate: (rowId: string) => useCompanyMutation(
      (id, body: Changed) => calls.update(id, rowId, body), DOCUMENT_AREAS),
    useAct: (rowId: string) => useCompanyMutation(
      (id, input: api.ActInput) => calls.act(id, rowId, input), DOCUMENT_AREAS),
  };
}

export const gateHooks = documentHooks("gate-entries", api.gates);
export const issueHooks = documentHooks("goods-issues", api.issues);
export const adjustmentHooks = documentHooks("stock-adjustments", api.adjustments);
export const dispatchHooks = documentHooks("dispatches", api.dispatches);
export const grnHooks = documentHooks("grns", api.grns);

export const useDeliver = (rowId: string) => useCompanyMutation(
  (id, body: Parameters<typeof api.deliver>[2]) => api.deliver(id, rowId, body), DOCUMENT_AREAS);
export const useReport = (query: Parameters<typeof api.getReport>[1]) => useCompanyQuery(
  "dispatches", ["report", query], (id) => api.getReport(id, query), { list: true });
export const useIncoming = (enabled: boolean) => useCompanyQuery(
  "dispatches", ["incoming"], (id) => api.listIncoming(id, ""), { enabled });

export const useBalances = (query: Parameters<typeof api.listBalances>[1]) => useCompanyQuery(
  "stock", ["balances", query], (id) => api.listBalances(id, query), { list: true });
export const useMovements = (query: Parameters<typeof api.listMovements>[1]) => useCompanyQuery(
  "stock", ["movements", query], (id) => api.listMovements(id, query), { list: true });

/** A CSV file from the API. Nothing changes, so nothing is refreshed. */
export const useExport = <Filter>(load: (companyId: string, query: Filter) => Promise<Blob>) =>
  useCompanyMutation(load, []);

export const useStores = (query: ListQuery) => useCompanyQuery(
  "stock", ["stores", query], (id) => api.listStores(id, query), { list: true });
export const useSaveStore = () => useCompanyMutation(api.saveStore, ["stock"]);
export const useCustomers = (query: ListQuery) => useCompanyQuery(
  "customers", ["list", query], (id) => api.listCustomers(id, query), { list: true });
export const useSaveCustomer = () => useCompanyMutation(api.saveCustomer, ["customers"]);
export const useSetCustomerActive = () =>
  useCompanyMutation(api.setCustomerActive, ["customers"]);

export const useVehicles = (query: ListQuery) => useCompanyQuery(
  "transport", ["vehicles", query], (id) => api.listVehicles(id, query), { list: true });
export const useSaveVehicle = () => useCompanyMutation(api.saveVehicle, ["transport"]);
export const useDrivers = (query: ListQuery) => useCompanyQuery(
  "transport", ["drivers", query], (id) => api.listDrivers(id, query), { list: true });
export const useSaveDriver = () => useCompanyMutation(api.saveDriver, ["transport"]);
export const useTransporters = (query: ListQuery) => useCompanyQuery(
  "transport", ["transporters", query], (id) => api.listTransporters(id, query), { list: true });
export const useSaveTransporter = () => useCompanyMutation(api.saveTransporter, ["transport"]);
