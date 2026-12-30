import { z } from "zod";

import { plain } from "@/lib/decimal";
import {
  money, optionalChoice, optionalDate, optionalPercent, optionalText, quantity, requiredChoice,
} from "@/lib/fields";

import type { RequisitionRecord } from "./api";

const item = z.object({
  /** The ID of a line that was saved before, so that the API can say what changed. */
  id: z.string().nullable(),
  product_id: requiredChoice,
  quantity,
  unit_id: optionalChoice,
  est_unit_price: money,
  tax_rate: optionalPercent,
  description: optionalText(500),
  specification: optionalText(4000),
  /** Only to show the names of saved choices. */
  product_name: z.string(),
  unit_code: z.string(),
});

/** A draft may be incomplete. The API checks the rest when it is submitted. */
export const requisitionSchema = z.object({
  project_id: requiredChoice,
  department_id: optionalChoice,
  cost_centre_id: optionalChoice,
  required_date: optionalDate,
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  purpose: optionalText(500),
  remarks: optionalText(2000),
  items: z.array(item),
});

export type RequisitionInput = z.input<typeof requisitionSchema>;
export type RequisitionValues = z.output<typeof requisitionSchema>;

export const newItem = (): RequisitionInput["items"][number] => ({
  id: null, product_id: "", quantity: "", unit_id: null, est_unit_price: "", tax_rate: "",
  description: "", specification: "", product_name: "", unit_code: "",
});

export function toForm(row?: RequisitionRecord): RequisitionInput {
  return {
    project_id: row?.document.project.id ?? "",
    department_id: row?.document.department_id ?? null,
    cost_centre_id: row?.cost_centre?.id ?? null,
    required_date: row?.required_date ?? "",
    priority: row?.priority ?? "NORMAL",
    purpose: row?.purpose ?? "", remarks: row?.remarks ?? "",
    items: row ? row.items.map((line) => ({
      id: line.id, product_id: line.product_id, quantity: plain(line.quantity),
      unit_id: line.unit_id, est_unit_price: plain(line.est_unit_price),
      tax_rate: plain(line.tax_rate), description: line.description ?? "",
      specification: line.specification ?? "", product_name: line.product_name,
      unit_code: line.unit_code,
    })) : [newItem()],
  };
}

export function toBody({ project_id, items, ...header }: RequisitionValues) {
  return {
    project_id,
    fields: {
      ...header,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      items: items.map(({ product_name, unit_code, ...line }) => line),
    },
  };
}
