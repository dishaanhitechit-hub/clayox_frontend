import { z } from "zod";

import { email, optionalEmail, optionalText, requiredChoice, requiredText } from "@/lib/fields";

/** GSTIN and PAN are written in capitals, however they are typed. */
const taxNumber = (length: number) =>
  optionalText(length).transform((value) => value?.toUpperCase() ?? null);

export const companySchema = z.object({
  name: requiredText(200),
  gstin: taxNumber(15),
  pan: taxNumber(10),
  email: optionalEmail,
  phone: optionalText(20),
  address: optionalText(1000),
});

export const newCompanySchema = companySchema.extend({ code: requiredText(20) });

export const adminSchema = z.object({
  email, full_name: optionalText(150), phone: optionalText(20),
});

export const settingsSchema = z.object({
  currency: requiredChoice,
  timezone: requiredChoice,
  financial_year_start_month: z.string().transform(Number),
  document_number_format: requiredText(100),
});
