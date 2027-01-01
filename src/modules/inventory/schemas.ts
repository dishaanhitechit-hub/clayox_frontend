import { z } from "zod";

import { isZero, plain } from "@/lib/decimal";
import {
  optionalChoice, optionalDate, optionalEmail, optionalQuantity, optionalText, quantity,
  requiredChoice, requiredText, signedQuantity,
} from "@/lib/fields";
import type { Schemas } from "@/types/common";

import {
  KINDS, type DispatchRecord, type GateRecord, type GrnRecord, type Line, type PendingOrder,
  type Truck, type VoucherRecord,
} from "./api";

const upper = (max: number) => optionalText(max).transform((value) => value?.toUpperCase() ?? null);

// ---- lists

export const customerSchema = z.object({
  code: requiredText(30), name: requiredText(200), gstin: upper(15),
  state_code: optionalText(2), address: optionalText(1000), contact_person: optionalText(150),
  email: optionalEmail, phone: optionalText(20),
});
export const vehicleSchema = z.object({
  number: requiredText(20), kind: optionalText(50), transporter_id: optionalChoice,
  capacity_kg: optionalQuantity, tare_kg: optionalQuantity, is_active: z.boolean(),
});
export const driverSchema = z.object({
  name: requiredText(150), phone: optionalText(20), licence_no: upper(30),
  is_active: z.boolean(),
});
export const transporterSchema = z.object({
  name: requiredText(200), phone: optionalText(20), gstin: upper(15), is_active: z.boolean(),
});
export const storeSchema = z.object({
  code: requiredText(30), project_id: requiredChoice, name: requiredText(200),
  address: optionalText(1000), is_active: z.boolean(),
});

// ---- the truck of a gate entry or dispatch

const truck = {
  vehicle_id: requiredChoice, driver_id: optionalChoice, transporter_id: optionalChoice,
  gross_kg: optionalQuantity, tare_kg: optionalQuantity,
};
const truckForm = (row?: Truck) => ({
  vehicle_id: row?.vehicle.id ?? "", driver_id: row?.driver?.id ?? null,
  transporter_id: row?.transporter?.id ?? null,
  gross_kg: row?.gross_kg ? plain(row.gross_kg) : "",
  tare_kg: row?.tare_kg ? plain(row.tare_kg) : "",
});

export const gateSchema = z.object({
  project_id: requiredChoice, party: requiredText(200), challan_no: optionalText(50),
  material: optionalText(500), remarks: optionalText(2000), ...truck,
});
export type GateInput = z.input<typeof gateSchema>;
export type GateValues = z.output<typeof gateSchema>;
export const gateForm = (row?: GateRecord): GateInput => ({
  project_id: row?.document.project.id ?? "", party: row?.party ?? "",
  challan_no: row?.challan_no ?? "", material: row?.material ?? "", remarks: row?.remarks ?? "",
  ...truckForm(row),
});

// ---- product lines

const names = z.object({ product: z.string(), unit: z.string() });
const line = {
  product_id: requiredChoice, unit_id: requiredChoice, weight_kg: optionalQuantity,
  /** Only shown, never sent. */
  shown: names,
};
const ONE_LINE = "Add at least one product.";
export const newLine = () => ({
  product_id: "", unit_id: "", quantity: "", weight_kg: "", shown: { product: "", unit: "" },
});
const lineForm = (item: Line) => ({
  product_id: item.product_id, unit_id: item.unit_id, quantity: plain(item.quantity),
  weight_kg: item.weight_kg ? plain(item.weight_kg) : "",
  shown: { product: item.product_name, unit: item.unit_code },
});
function withoutNames<T extends { shown: unknown }>({ shown, ...rest }: T) {
  void shown;
  return rest;
}

const voucher = {
  location_id: requiredChoice, remarks: optionalText(2000), department_id: optionalChoice,
};
export const issueSchema = z.object({
  ...voucher, issued_to: requiredText(200), purpose: optionalText(500),
  items: z.array(z.object({ ...line, quantity })).min(1, ONE_LINE),
});
/** An adjustment has no receiver, but always a reason, and may take stock away. */
export const adjustmentSchema = z.object({
  ...voucher, issued_to: optionalText(200), purpose: requiredText(500),
  items: z.array(z.object({ ...line, quantity: signedQuantity })).min(1, ONE_LINE),
});
export type VoucherInput = z.input<typeof issueSchema>;
export type VoucherValues = z.output<typeof issueSchema> | z.output<typeof adjustmentSchema>;
export const voucherForm = (row?: VoucherRecord): VoucherInput => ({
  location_id: row?.location.id ?? "", remarks: row?.remarks ?? "",
  department_id: row?.document.department_id ?? null, issued_to: row?.issued_to ?? "",
  purpose: row?.purpose ?? "", items: row?.items.map(lineForm) ?? [newLine()],
});
export const issueBody = (values: VoucherValues): Schemas["IssueFields"] => ({
  ...values, issued_to: values.issued_to ?? "", items: values.items.map(withoutNames),
});
export const adjustmentBody = (values: VoucherValues): Schemas["AdjustmentFields"] => ({
  location_id: values.location_id, purpose: values.purpose ?? "", remarks: values.remarks,
  items: values.items.map(withoutNames),
});

// ---- dispatches

const REQUIRED = "This field is required.";
export const dispatchSchema = z.object({
  kind: z.enum(KINDS), from_location_id: optionalChoice, to_location_id: optionalChoice,
  customer_id: optionalChoice, purchase_order_id: optionalChoice, ...truck,
  delivery_address: optionalText(500), expected_on: optionalDate, challan_no: optionalText(50),
  eway_bill_no: optionalText(20), lr_no: optionalText(50), remarks: optionalText(2000),
  items: z.array(z.object({
    ...line, quantity, po_item_id: z.string().nullable(),
  })).min(1, ONE_LINE),
}).superRefine((values, context) => {
  for (const name of NEEDED[values.kind]) {
    if (!values[name]) context.addIssue({ code: "custom", path: [name], message: REQUIRED });
  }
});
const NEEDED = {
  CUSTOMER: ["from_location_id", "customer_id"],
  TRANSFER: ["from_location_id", "to_location_id"],
  INBOUND: ["to_location_id", "purchase_order_id"],
} as const;
export type DispatchInput = z.input<typeof dispatchSchema>;
export type DispatchValues = z.output<typeof dispatchSchema>;
export const newDispatchLine = () => ({ ...newLine(), po_item_id: null });
/** What is still to come of an order, as lines to start from. */
export const linesOfOrder = (order: PendingOrder) => order.items.map((item) => ({
  product_id: item.product_id, unit_id: item.unit_id, po_item_id: item.po_item_id,
  quantity: plain(item.pending), weight_kg: "",
  shown: { product: item.product_name, unit: item.unit_code },
}));
export const dispatchForm = (row?: DispatchRecord): DispatchInput => ({
  kind: row?.kind ?? "CUSTOMER", from_location_id: row?.from_location?.id ?? null,
  to_location_id: row?.to_location?.id ?? null, customer_id: row?.customer?.id ?? null,
  purchase_order_id: row?.purchase_order_id ?? null, ...truckForm(row),
  delivery_address: row?.delivery_address ?? "", expected_on: row?.expected_on ?? "",
  challan_no: row?.challan_no ?? "", eway_bill_no: row?.eway_bill_no ?? "",
  lr_no: row?.lr_no ?? "", remarks: row?.remarks ?? "",
  items: row?.items.map((item) => ({ ...lineForm(item), po_item_id: item.po_item_id }))
    ?? [newDispatchLine()],
});
/** Fields of another kind may still be filled in from before. They are not sent. */
export function dispatchBody({ kind, ...values }: DispatchValues): Schemas["DispatchCreate"] {
  const only = (name: string, value: string | null) =>
    ((NEEDED[kind] as readonly string[]).includes(name) ? value : null);
  return {
    ...values, kind,
    from_location_id: only("from_location_id", values.from_location_id),
    to_location_id: only("to_location_id", values.to_location_id),
    customer_id: only("customer_id", values.customer_id),
    purchase_order_id: only("purchase_order_id", values.purchase_order_id),
    items: values.items.map((item) => {
      const { po_item_id, ...rest } = withoutNames(item);
      return kind === "INBOUND"
        ? { po_item_id, quantity: rest.quantity, weight_kg: rest.weight_kg } : rest;
    }),
  };
}

// ---- goods receipts

export const grnSchema = z.object({
  dispatch_id: optionalChoice, purchase_order_id: optionalChoice, location_id: optionalChoice,
  gate_entry_id: optionalChoice, challan_no: optionalText(50), remarks: optionalText(2000),
  items: z.array(z.object({
    source_item_id: z.string(),
    quantity, rejected_quantity: optionalQuantity,
    reject_reason: optionalText(500), weight_kg: optionalQuantity,
    shown: names.extend({ most: z.string() }),
  })).min(1, "Nothing is left to receive."),
}).superRefine((values, context) => {
  if (!values.dispatch_id && !values.purchase_order_id) {
    context.addIssue({ code: "custom", path: ["purchase_order_id"], message: REQUIRED });
  }
  if (values.purchase_order_id && !values.dispatch_id && !values.location_id) {
    context.addIssue({ code: "custom", path: ["location_id"], message: REQUIRED });
  }
  values.items.forEach((item, index) => {
    if (item.rejected_quantity && !isZero(item.rejected_quantity) && !item.reject_reason) {
      context.addIssue({ code: "custom", path: ["items", index, "reject_reason"], message: REQUIRED });
    }
  });
});
export type GrnInput = z.input<typeof grnSchema>;
export type GrnValues = z.output<typeof grnSchema>;
type GrnLineInput = GrnInput["items"][number];

const arriving = (id: string, product: string, unit: string, most: string, weight = ""):
GrnLineInput => ({
  source_item_id: id, quantity: plain(most), rejected_quantity: "", reject_reason: "",
  weight_kg: weight && plain(weight), shown: { product, unit, most: plain(most) },
});
export const linesFromOrder = (order: PendingOrder) => order.items.map((item) =>
  arriving(item.po_item_id, item.product_name, item.unit_code, item.pending));
export const linesFromTrip = (trip: DispatchRecord) => trip.items.map((item) =>
  arriving(item.id, item.product_name, item.unit_code, item.quantity, item.weight_kg));
export const grnForm = (row?: GrnRecord): GrnInput => ({
  dispatch_id: row?.dispatch_id ?? null, purchase_order_id: row?.purchase_order_id ?? null,
  location_id: row?.location.id ?? null, gate_entry_id: row?.gate_entry?.id ?? null,
  challan_no: row?.challan_no ?? "", remarks: row?.remarks ?? "",
  items: row?.items.map((item) => ({
    source_item_id: item.source_item_id, quantity: plain(item.quantity),
    rejected_quantity: isZero(item.rejected_quantity) ? "" : plain(item.rejected_quantity),
    reject_reason: item.reject_reason ?? "", weight_kg: plain(item.weight_kg),
    shown: { product: item.product_name, unit: item.unit_code, most: "" },
  })) ?? [],
});
export function grnFields(values: GrnValues) {
  return {
    gate_entry_id: values.gate_entry_id, challan_no: values.challan_no, remarks: values.remarks,
    items: values.items.map((item) => (
      { ...withoutNames(item), rejected_quantity: item.rejected_quantity ?? "0" })),
  };
}

// ---- delivery to a customer

export const deliverySchema = z.object({
  received_by: requiredText(150),
  items: z.array(z.object({
    id: z.string(), received_quantity: quantity, received_weight_kg: quantity, shown: names,
  })),
});
export const deliveryForm = (row: DispatchRecord): z.input<typeof deliverySchema> => ({
  received_by: "",
  items: row.items.map((item) => ({
    id: item.id, received_quantity: plain(item.quantity),
    received_weight_kg: plain(item.weight_kg),
    shown: { product: item.product_name, unit: item.unit_code },
  })),
});
export const deliveryBody = (values: z.output<typeof deliverySchema>) => ({
  received_by: values.received_by, items: values.items.map(withoutNames),
});
