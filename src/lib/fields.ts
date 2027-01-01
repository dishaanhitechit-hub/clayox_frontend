/** Zod building blocks. Quick feedback only: the API decides what is valid. */
import { z } from "zod";

const REQUIRED = "This field is required.";
const tooLong = (max: number) => `Longer than ${max} characters.`;

export const requiredText = (max: number) =>
  z.string().trim().min(1, REQUIRED).max(max, tooLong(max));

/** Empty becomes null, which is what the API stores. */
export const optionalText = (max: number) =>
  z.string().trim().max(max, tooLong(max)).transform((value) => value || null);

export const email = z.string().trim().min(1, REQUIRED).max(254, tooLong(254))
  .pipe(z.email("Not a valid email address."));

export const optionalEmail = z.string().trim().max(254, tooLong(254))
  .refine((value) => !value || z.email().safeParse(value).success, "Not a valid email address.")
  .transform((value) => value || null);

/** An ID or date chosen in the form. */
export const optionalChoice = z.string().nullable().transform((value) => value || null);
export const requiredChoice = z.string({ error: REQUIRED }).min(1, REQUIRED);

export const MIN_PASSWORD = 10;
export const newPassword = z.string()
  .min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`)
  .max(128, "Use at most 128 characters.");

/** Amounts stay text, so no digit is lost. Commas are allowed: "1,00,000". */
const number = (decimals: number) => z.string()
  .transform((value) => value.replaceAll(",", "").trim())
  .refine((value) => value === "" || /^\d{1,15}(\.\d+)?$/.test(value), "Enter a number, such as 1250.50.")
  .refine((value) => (value.split(".")[1]?.length ?? 0) <= decimals,
    `Use at most ${decimals} decimals.`);

const required = (decimals: number) =>
  number(decimals).refine((value) => value !== "", REQUIRED);
const optional = (decimals: number) =>
  number(decimals).transform((value) => value || null);

export const money = required(2);
export const optionalMoney = optional(2);
export const quantity = required(3);
export const percent = required(2);
export const optionalPercent = optional(2);

/** From a date input: "" or "2026-04-01". */
export const optionalDate = z.string().transform((value) => value || null);
export const requiredDate = z.string().min(1, REQUIRED);

export const optionalQuantity = optional(3);
/** Above 0 adds, below 0 takes away. */
export const signedQuantity = z.string()
  .transform((value) => value.replaceAll(",", "").replace("−", "-").trim())
  .refine((value) => value !== "", REQUIRED)
  .refine((value) => value === "" || /^-?\d{1,15}(\.\d{1,3})?$/.test(value),
    "Enter a number, such as 100 or -5.5.");
