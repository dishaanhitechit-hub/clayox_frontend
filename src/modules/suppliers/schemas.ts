import { z } from "zod";

import { optionalEmail, optionalText, requiredText } from "@/lib/fields";

/** Official numbers are written in capitals, however they are typed. */
const official = (length: number) =>
  optionalText(length).transform((value) => value?.toUpperCase() ?? null);

export const supplierSchema = z.object({
  code: requiredText(30),
  name: requiredText(200),
  gstin: official(15),
  pan: official(10),
  state_code: optionalText(2),
  address: optionalText(1000),
  contact_person: optionalText(150),
  email: optionalEmail,
  phone: optionalText(20),
  payment_terms: optionalText(500),
});

export const bankSchema = z.object({
  account_holder: requiredText(150),
  bank_name: requiredText(150),
  branch: optionalText(150),
  ifsc: requiredText(11).transform((value) => value.toUpperCase()),
  account_number: requiredText(40).transform((value) => value.replace(/\s/g, "").toUpperCase()),
});
