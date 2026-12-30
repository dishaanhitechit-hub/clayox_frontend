import { z } from "zod";

import { optionalText, percent, requiredChoice, requiredText } from "@/lib/fields";

export const productSchema = z.object({
  code: requiredText(30),
  name: requiredText(200),
  category_id: requiredChoice,
  unit_id: requiredChoice,
  gst_rate: percent,
  hsn_code: optionalText(8),
  description: optionalText(2000),
  specifications: optionalText(4000),
});

export const categorySchema = z.object({ name: requiredText(100), is_active: z.boolean() });
export const unitSchema = z.object({
  code: requiredText(10), name: requiredText(50), is_active: z.boolean(),
});
