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
