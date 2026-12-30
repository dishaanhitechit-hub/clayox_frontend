import { z } from "zod";

import { isZero, plain } from "@/lib/decimal";
import {
  money, optionalDate, optionalMoney, optionalPercent, optionalText, quantity, requiredChoice,
} from "@/lib/fields";
import type { ConvertibleItem } from "@/modules/requisitions/api";
import type { Schemas } from "@/types/common";

import type { OrderRecord } from "./api";

const item = z.object({
  requisition_item_id: z.string(),
  quantity,
  unit_price: money,
  discount: optionalMoney,
  gst_rate: optionalPercent,
  description: optionalText(500),
  specification: optionalText(4000),
  /** Only shown, never sent. */
  shown: z.object({
    product: z.string(), unit: z.string(), requisition: z.string(),
    /** What can still be ordered, as the API said. */
    most: z.string(),
    /** The supplier already has this line. */
    issued: z.boolean(),
  }),
});

export const orderSchema = z.object({
  supplier_id: requiredChoice,
  place_of_supply: optionalText(2),
  expected_delivery: optionalDate,
  payment_terms: optionalText(500),
  delivery_terms: optionalText(500),
  delivery_address: optionalText(500),
  remarks: optionalText(2000),
  items: z.array(item).min(1, "Add at least one line from a requisition."),
});

export type OrderInput = z.input<typeof orderSchema>;
export type OrderValues = z.output<typeof orderSchema>;
export type OrderLine = OrderInput["items"][number];

/** A line of an approved requisition, with everything that is left of it. */
export const lineFrom = (source: ConvertibleItem, requisition: string): OrderLine => ({
  requisition_item_id: source.id, quantity: plain(source.balance),
  unit_price: plain(source.est_unit_price), discount: "", gst_rate: plain(source.tax_rate),
  description: source.description ?? "", specification: source.specification ?? "",
  shown: {
    product: source.product_name, unit: source.unit_code, requisition,
    most: plain(source.balance), issued: false,
  },
});

export function toForm(order?: OrderRecord): OrderInput {
  return {
    supplier_id: order?.supplier.id ?? "", place_of_supply: order?.place_of_supply ?? "",
    expected_delivery: order?.expected_delivery ?? "", payment_terms: order?.payment_terms ?? "",
    delivery_terms: order?.delivery_terms ?? "", delivery_address: order?.delivery_address ?? "",
    remarks: order?.remarks ?? "",
    items: order?.items.map((line) => ({
      requisition_item_id: line.requisition_item_id, quantity: plain(line.quantity),
      unit_price: plain(line.unit_price),
      discount: isZero(line.discount) ? "" : plain(line.discount), gst_rate: plain(line.gst_rate),
      description: line.description ?? "", specification: line.specification ?? "",
      shown: {
        product: line.product_name, unit: line.unit_code, requisition: line.requisition_number,
        most: plain(line.available_quantity), issued: line.issued_quantity !== null,
      },
    })) ?? [],
  };
}

export function toBody({ items, ...header }: OrderValues): Schemas["OrderCreate"] {
  return {
    ...header,
    items: items.map((line) => ({
      requisition_item_id: line.requisition_item_id, quantity: line.quantity,
      unit_price: line.unit_price, discount: line.discount ?? "0", gst_rate: line.gst_rate,
      description: line.description, specification: line.specification,
    })),
  };
}
