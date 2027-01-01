/** Stores, stock, trucks, gate entries, receipts, issues and dispatches. */
import type { DocumentRecord, DocumentRow } from "@/modules/documents/api";
import type { SupplierRef } from "@/modules/purchase-orders/api";
import { api, inCompany, one, page } from "@/services/api";
import type { ListQuery, Loaded, Option, Schemas } from "@/types/common";

const at = (companyId: string) => ({ headers: inCompany(companyId) });
const withKey = (companyId: string, key: string) =>
  ({ headers: { ...inCompany(companyId), "Idempotency-Key": key } });
const active = (q: string) => ({ q: q || undefined, is_active: true });

// ---- lists to choose from

export type Customer = Loaded<Schemas["CustomerOutput"],
  "gstin" | "state_code" | "address" | "contact_person" | "email" | "phone">;
export type Transporter = Loaded<Schemas["TransporterOutput"], "phone" | "gstin">;
/** Phone and licence are null without a right to this list. */
export type Driver = Loaded<Schemas["DriverOutput"], "phone" | "licence_no">;
export type Vehicle = Omit<Loaded<Schemas["VehicleOutput"], "kind" | "capacity_kg" | "tare_kg">,
  "transporter"> & { transporter: { id: string; name: string } | null };
interface ProjectRef { id: string; code: string; name: string }
export interface StoreRef { id: string; code: string; name: string; project: ProjectRef }
export type Store = StoreRef & { address: string | null; is_active: boolean; row_version: number };

export const listCustomers = (id: string, query: ListQuery) =>
  page<Customer>(api.GET("/api/customers", { ...at(id), params: { query } }));
export const saveCustomer = (id: string, { customer, code, ...body }: {
  customer?: Customer } & Schemas["CustomerCreate"]) => one<Customer>(customer
  ? api.PUT("/api/customers/{customer_id}", {
    ...at(id), params: { path: { customer_id: customer.id } },
    body: { ...body, row_version: customer.row_version },
  })
  : api.POST("/api/customers", { ...at(id), body: { ...body, code } }));
export const setCustomerActive = (id: string, input: { customerId: string; active: boolean }) => {
  const place = { ...at(id), params: { path: { customer_id: input.customerId } } };
  return one<Customer>(input.active
    ? api.POST("/api/customers/{customer_id}/activate", place)
    : api.POST("/api/customers/{customer_id}/deactivate", place));
};

export const listVehicles = (id: string, query: ListQuery) =>
  page<Vehicle>(api.GET("/api/transport/vehicles", { ...at(id), params: { query } }));
export const saveVehicle = (id: string, { row, ...body }: {
  row?: Vehicle } & Schemas["VehicleInput"]) => one<Vehicle>(row
  ? api.PUT("/api/transport/vehicles/{vehicle_id}", {
    ...at(id), params: { path: { vehicle_id: row.id } },
    body: { ...body, row_version: row.row_version },
  })
  : api.POST("/api/transport/vehicles", { ...at(id), body }));

export const listDrivers = (id: string, query: ListQuery) =>
  page<Driver>(api.GET("/api/transport/drivers", { ...at(id), params: { query } }));
export const saveDriver = (id: string, { row, ...body }: {
  row?: Driver } & Schemas["DriverInput"]) => one<Driver>(row
  ? api.PUT("/api/transport/drivers/{driver_id}", {
    ...at(id), params: { path: { driver_id: row.id } },
    body: { ...body, row_version: row.row_version },
  })
  : api.POST("/api/transport/drivers", { ...at(id), body }));

export const listTransporters = (id: string, query: ListQuery) =>
  page<Transporter>(api.GET("/api/transport/transporters", { ...at(id), params: { query } }));
export const saveTransporter = (id: string, { row, ...body }: {
  row?: Transporter } & Schemas["TransporterInput"]) => one<Transporter>(row
  ? api.PUT("/api/transport/transporters/{transporter_id}", {
    ...at(id), params: { path: { transporter_id: row.id } },
    body: { ...body, row_version: row.row_version },
  })
  : api.POST("/api/transport/transporters", { ...at(id), body }));

export const listStores = (id: string, query: ListQuery & { project_id?: string }) =>
  page<Store>(api.GET("/api/stock/locations", { ...at(id), params: { query } }));
export const saveStore = (id: string, { store, code, project_id, ...body }: {
  store?: Store; code: string; project_id: string; name: string; address: string | null;
  is_active: boolean;
}) => one<Store>(store
  ? api.PUT("/api/stock/locations/{location_id}", {
    ...at(id), params: { path: { location_id: store.id } },
    body: { ...body, row_version: store.row_version },
  })
  : api.POST("/api/stock/locations", {
    ...at(id), body: { code, project_id, name: body.name, address: body.address },
  }));

export type StoreOption = Option & { store?: Store };
export async function storeOptions(id: string, q: string): Promise<StoreOption[]> {
  return (await listStores(id, active(q))).rows.map((store) => (
    { value: store.id, label: store.name, hint: `${store.code} · ${store.project.name}`, store }));
}
export type VehicleOption = Option & { vehicle?: Vehicle };
export async function vehicleOptions(id: string, q: string): Promise<VehicleOption[]> {
  return (await listVehicles(id, active(q))).rows.map((vehicle) => ({
    value: vehicle.id, label: vehicle.number, vehicle,
    hint: [vehicle.kind, vehicle.transporter?.name].filter(Boolean).join(" · ") || null,
  }));
}
export async function driverOptions(id: string, q: string): Promise<Option[]> {
  return (await listDrivers(id, active(q))).rows.map((row) => (
    { value: row.id, label: row.name, hint: row.phone }));
}
export async function transporterOptions(id: string, q: string): Promise<Option[]> {
  return (await listTransporters(id, active(q))).rows.map((row) => (
    { value: row.id, label: row.name }));
}
/** Needs only the right to write dispatches. */
export type CustomerOption = Option & { address?: string | null };
export async function customerOptions(id: string, q: string): Promise<CustomerOption[]> {
  const { rows } = await page<Loaded<Schemas["CustomerChoice"], "address">>(
    api.GET("/api/dispatches/customers", { ...at(id), params: { query: { q: q || undefined } } }));
  return rows.map((row) => (
    { value: row.id, label: row.name, hint: row.code, address: row.address }));
}

// ---- stock

type InStore<T> = Omit<T, "location"> & { location: StoreRef };
export type Balance = InStore<Loaded<Schemas["BalanceOutput"]>>;
export type Movement = InStore<Loaded<Schemas["MovementOutput"], "weight_kg">>;
export interface StockFilter {
  q?: string; project_id?: string; location_id?: string; product_id?: string;
}
export interface MovementFilter extends StockFilter { date_from?: string; date_to?: string }
type Paged<T> = T & { page?: number; page_size?: number };

export const listBalances = (id: string, query: Paged<StockFilter>) =>
  page<Balance>(api.GET("/api/stock/balances", { ...at(id), params: { query } }));
export const listMovements = (id: string, query: Paged<MovementFilter>) =>
  page<Movement>(api.GET("/api/stock/movements", { ...at(id), params: { query } }));

const blob = async (call: Promise<{ data?: unknown }>) => (await call).data as Blob;
export const exportBalances = (id: string, query: StockFilter) => blob(
  api.GET("/api/stock/balances/export", { ...at(id), params: { query }, parseAs: "blob" }));
export const exportMovements = (id: string, query: MovementFilter) => blob(
  api.GET("/api/stock/movements/export", { ...at(id), params: { query }, parseAs: "blob" }));

// ---- documents

export interface Line {
  id: string; line_no: number; product_id: string; product_code: string; product_name: string;
  unit_id: string; unit_code: string; quantity: string; weight_kg: string | null;
}
interface Ref { id: string; name: string }
/** The truck of a gate entry or dispatch. */
export interface Truck {
  vehicle: { id: string; number: string; kind: string | null };
  driver: Ref | null; transporter: Ref | null;
  gross_kg: string | null; tare_kg: string | null; net_kg: string | null;
}
export interface DocumentFilter {
  page?: number; page_size?: number; q?: string; status?: string; project_id?: string;
}
export interface ActInput<Action extends string = "confirm" | "cancel"> {
  action: Action; row_version: number; remarks: string;
}

export interface Gate extends Truck {
  document: DocumentRow; arrived_at: string; departed_at: string | null; party: string;
  challan_no: string | null; material: string | null;
}
export type GateRecord = Gate & { document: DocumentRecord; remarks: string | null };
const gate = (companyId: string, id: string) =>
  ({ ...at(companyId), params: { path: { entry_id: id } } });
export const gates = {
  list: (id: string, query: DocumentFilter) =>
    page<Gate>(api.GET("/api/gate-entries", { ...at(id), params: { query } })),
  get: (id: string, entry: string) =>
    one<GateRecord>(api.GET("/api/gate-entries/{entry_id}", gate(id, entry))),
  create: (id: string, key: string, body: Schemas["GateCreate"]) =>
    one<GateRecord>(api.POST("/api/gate-entries", { ...withKey(id, key), body })),
  update: (id: string, entry: string, body: Schemas["GateUpdate"]) =>
    one<GateRecord>(api.PUT("/api/gate-entries/{entry_id}", { ...gate(id, entry), body })),
  act: (id: string, entry: string, { action, row_version, remarks }: ActInput) =>
    one<GateRecord>(action === "confirm"
      ? api.POST("/api/gate-entries/{entry_id}/confirm", { ...gate(id, entry), body: { row_version } })
      : api.POST("/api/gate-entries/{entry_id}/cancel", { ...gate(id, entry), body: { row_version, remarks } })),
};

export interface Voucher {
  document: DocumentRow; voucher_date: string; location: StoreRef; issued_to: string | null;
  purpose: string | null;
}
export type VoucherRecord = Voucher & {
  document: DocumentRecord; remarks: string | null; items: Line[];
};
const voucher = (companyId: string, id: string) =>
  ({ ...at(companyId), params: { path: { voucher_id: id } } });
export const issues = {
  list: (id: string, query: DocumentFilter) =>
    page<Voucher>(api.GET("/api/goods-issues", { ...at(id), params: { query } })),
  get: (id: string, row: string) =>
    one<VoucherRecord>(api.GET("/api/goods-issues/{voucher_id}", voucher(id, row))),
  create: (id: string, key: string, body: Schemas["IssueFields"]) =>
    one<VoucherRecord>(api.POST("/api/goods-issues", { ...withKey(id, key), body })),
  update: (id: string, row: string, body: Schemas["IssueUpdate"]) =>
    one<VoucherRecord>(api.PUT("/api/goods-issues/{voucher_id}", { ...voucher(id, row), body })),
  act: (id: string, row: string, { action, row_version, remarks }: ActInput) =>
    one<VoucherRecord>(action === "confirm"
      ? api.POST("/api/goods-issues/{voucher_id}/confirm", { ...voucher(id, row), body: { row_version } })
      : api.POST("/api/goods-issues/{voucher_id}/cancel", { ...voucher(id, row), body: { row_version, remarks } })),
};
export const adjustments = {
  list: (id: string, query: DocumentFilter) =>
    page<Voucher>(api.GET("/api/stock-adjustments", { ...at(id), params: { query } })),
  get: (id: string, row: string) =>
    one<VoucherRecord>(api.GET("/api/stock-adjustments/{voucher_id}", voucher(id, row))),
  create: (id: string, key: string, body: Schemas["AdjustmentFields"]) =>
    one<VoucherRecord>(api.POST("/api/stock-adjustments", { ...withKey(id, key), body })),
  update: (id: string, row: string, body: Schemas["AdjustmentUpdate"]) =>
    one<VoucherRecord>(api.PUT("/api/stock-adjustments/{voucher_id}", { ...voucher(id, row), body })),
  act: (id: string, row: string, { action, row_version, remarks }: ActInput) =>
    one<VoucherRecord>(action === "confirm"
      ? api.POST("/api/stock-adjustments/{voucher_id}/confirm", { ...voucher(id, row), body: { row_version } })
      : api.POST("/api/stock-adjustments/{voucher_id}/cancel", { ...voucher(id, row), body: { row_version, remarks } })),
};

export const KINDS = ["CUSTOMER", "TRANSFER", "INBOUND"] as const;
export type Kind = typeof KINDS[number];
export const KIND_WORDS: Record<Kind, string> = {
  CUSTOMER: "To a customer", TRANSFER: "To another store", INBOUND: "From a supplier",
};
export interface Dispatch extends Truck {
  document: DocumentRow; kind: Kind; from_location: StoreRef | null; to_location: StoreRef | null;
  customer: { id: string; code: string; name: string } | null; supplier?: SupplierRef | null;
  weight_kg: string; expected_on: string | null; dispatched_at: string | null;
  delivered_at: string | null;
}
export type DispatchLine = Line & {
  weight_kg: string; po_item_id: string | null; received_quantity: string | null;
  received_weight_kg: string | null;
};
export type DispatchRecord = Dispatch & {
  document: DocumentRecord; purchase_order_id: string | null; purchase_order_number?: string;
  delivery_address: string | null; challan_no: string | null; eway_bill_no: string | null;
  lr_no: string | null; remarks: string | null; received_by: string | null;
  items: DispatchLine[];
};
export interface DispatchFilter extends DocumentFilter {
  kind?: Kind; vehicle_id?: string; product_id?: string; customer_id?: string;
  date_from?: string; date_to?: string;
}
const trip = (companyId: string, id: string) =>
  ({ ...at(companyId), params: { path: { dispatch_id: id } } });
export const dispatches = {
  list: (id: string, query: DispatchFilter) =>
    page<Dispatch>(api.GET("/api/dispatches", { ...at(id), params: { query } })),
  get: (id: string, row: string) =>
    one<DispatchRecord>(api.GET("/api/dispatches/{dispatch_id}", trip(id, row))),
  create: (id: string, key: string, body: Schemas["DispatchCreate"]) =>
    one<DispatchRecord>(api.POST("/api/dispatches", { ...withKey(id, key), body })),
  update: (id: string, row: string, body: Schemas["DispatchUpdate"]) =>
    one<DispatchRecord>(api.PUT("/api/dispatches/{dispatch_id}", { ...trip(id, row), body })),
  act: (id: string, row: string, { action, row_version, remarks }: ActInput) =>
    one<DispatchRecord>(action === "confirm"
      ? api.POST("/api/dispatches/{dispatch_id}/confirm", { ...trip(id, row), body: { row_version } })
      : api.POST("/api/dispatches/{dispatch_id}/cancel", { ...trip(id, row), body: { row_version, remarks } })),
};
export const deliver = (id: string, row: string, body: Schemas["DeliverInput"]) =>
  one<DispatchRecord>(api.POST("/api/dispatches/{dispatch_id}/deliver", { ...trip(id, row), body }));

export const GROUPS = ["vehicle", "product", "date", "destination"] as const;
export type Group = typeof GROUPS[number];
export type ReportFilter = Omit<DispatchFilter, "page" | "page_size" | "q" | "status">;
export interface Totals {
  trips: number; sent_kg: string; in_transit_kg: string; received_kg: string;
  difference_kg: string;
}
export type ReportRow = Totals & {
  key: string; label: string; unit_code?: string; quantity?: string;
};
export type Report = Totals & { rows: ReportRow[] };
export const getReport = (id: string, query: ReportFilter & { group_by: Group }) =>
  one<Report>(api.GET("/api/dispatches/report", { ...at(id), params: { query } }));
export const exportDispatches = (id: string, query: ReportFilter) => blob(
  api.GET("/api/dispatches/export", { ...at(id), params: { query }, parseAs: "blob" }));

export type PendingItem = Loaded<Schemas["ReceivableItem"]>;
/** An issued order without prices. */
export interface PendingOrder {
  id: string; doc_number: string; project: ProjectRef; supplier: SupplierRef;
  expected_delivery: string | null; items: PendingItem[];
}
export type OrderOption = Option & { order?: PendingOrder };
const asOptions = (rows: PendingOrder[]): OrderOption[] => rows.map((order) => (
  { value: order.id, label: order.doc_number, hint: order.supplier.name, order }));
export async function orderOptions(id: string, q: string, use: "grns" | "dispatches") {
  const query = { ...at(id), params: { query: { q: q || undefined } } };
  return asOptions((await page<PendingOrder>(use === "grns"
    ? api.GET("/api/grns/purchase-orders", query)
    : api.GET("/api/dispatches/purchase-orders", query))).rows);
}

export interface Grn {
  document: DocumentRow; receipt_date: string; location: StoreRef;
  purchase_order_id: string | null; purchase_order_number?: string;
  supplier?: SupplierRef | null; dispatch_id: string | null; dispatch_number?: string;
  challan_no: string | null;
}
export type GrnLine = Line & {
  weight_kg: string; source_item_id: string; rejected_quantity: string;
  accepted_quantity: string; reject_reason: string | null;
};
export type GrnRecord = Grn & {
  document: DocumentRecord; remarks: string | null; items: GrnLine[];
  gate_entry: { id: string; doc_number: string; vehicle_number: string; net_kg: string | null } | null;
};
const grn = (companyId: string, id: string) =>
  ({ ...at(companyId), params: { path: { grn_id: id } } });
export const grns = {
  list: (id: string, query: DocumentFilter) =>
    page<Grn>(api.GET("/api/grns", { ...at(id), params: { query } })),
  get: (id: string, row: string) =>
    one<GrnRecord>(api.GET("/api/grns/{grn_id}", grn(id, row))),
  create: (id: string, key: string, body: Schemas["GrnCreate"]) =>
    one<GrnRecord>(api.POST("/api/grns", { ...withKey(id, key), body })),
  update: (id: string, row: string, body: Schemas["GrnUpdate"]) =>
    one<GrnRecord>(api.PUT("/api/grns/{grn_id}", { ...grn(id, row), body })),
  act: (id: string, row: string, { action, row_version, remarks }: ActInput) =>
    one<GrnRecord>(action === "confirm"
      ? api.POST("/api/grns/{grn_id}/confirm", { ...grn(id, row), body: { row_version } })
      : api.POST("/api/grns/{grn_id}/cancel", { ...grn(id, row), body: { row_version, remarks } })),
};
/** Trucks on their way to a store where this person may write receipts. */
export const listIncoming = (id: string, q: string) => page<DispatchRecord>(
  api.GET("/api/grns/incoming", { ...at(id), params: { query: { q: q || undefined } } }));
export type TripOption = Option & { trip?: DispatchRecord };
export async function incomingOptions(id: string, q: string): Promise<TripOption[]> {
  return (await listIncoming(id, q)).rows.map((row) => ({
    value: row.document.id, label: `${row.vehicle.number} · ${row.document.doc_number}`,
    hint: `${row.supplier?.name ?? row.from_location?.name ?? ""} → ${row.to_location?.name ?? ""}`,
    trip: row,
  }));
}
export async function gateOptions(id: string, projectId: string, q: string): Promise<Option[]> {
  const { rows } = await page<Gate>(api.GET("/api/grns/gate-entries", {
    ...at(id), params: { query: { q: q || undefined, project_id: projectId || undefined } },
  }));
  return rows.map((row) => ({
    value: row.document.id, label: `${row.vehicle.number} · ${row.document.doc_number}`,
    hint: row.party,
  }));
}
