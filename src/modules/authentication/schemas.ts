import { z } from "zod";

import { email, newPassword } from "@/lib/fields";

const REQUIRED = "This field is required.";
const typedPassword = z.string().min(1, REQUIRED).max(128, "Use at most 128 characters.");

export const loginSchema = z.object({ email, password: typedPassword });
export const forgotSchema = z.object({ email });

export const setPasswordSchema = z.object({
  password: newPassword,
  repeat: z.string().min(1, REQUIRED),
}).refine((value) => value.password === value.repeat, {
  path: ["repeat"], message: "The two passwords are not the same.",
});

export const changePasswordSchema = z.object({
  current_password: typedPassword,
  new_password: newPassword,
  repeat: z.string().min(1, REQUIRED),
}).refine((value) => value.new_password === value.repeat, {
  path: ["repeat"], message: "The two passwords are not the same.",
});
