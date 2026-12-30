"use client";

import {
  DOCUMENT_AREAS, useCompanyMutation, useCompanyQuery, useReloadRecord,
} from "@/hooks/use-company-data";
import type { Schemas } from "@/types/common";

import * as api from "./api";

export const useOrders = (query: api.OrderFilter) => useCompanyQuery(
  "orders", ["list", query], (id) => api.listOrders(id, query), { list: true },
);
export const useOrder = (orderId: string) =>
  useCompanyQuery("orders", ["one", orderId], (id) => api.getOrder(id, orderId));
export const useReloadOrder = (orderId: string) =>
  useReloadRecord("orders", orderId, api.getOrder);
export const useCreateOrder = () => useCompanyMutation(
  (id, { key, body }: { key: string; body: Schemas["OrderCreate"] }) =>
    api.createOrder(id, key, body), DOCUMENT_AREAS,
);
export const useUpdateOrder = (orderId: string) => useCompanyMutation(
  (id, body: Schemas["OrderUpdate"]) => api.updateOrder(id, orderId, body), DOCUMENT_AREAS,
);
export const useActOnOrder = (orderId: string) => useCompanyMutation(
  (id, input: Parameters<typeof api.actOnOrder>[2]) => api.actOnOrder(id, orderId, input),
  DOCUMENT_AREAS,
);
