import { z } from "zod";

import { email, optionalChoice, optionalText, requiredText } from "@/lib/fields";

export const userSchema = z.object({
  full_name: requiredText(150),
  phone: optionalText(20),
  job_title: optionalText(100),
  department_id: optionalChoice,
  reports_to_user_id: optionalChoice,
});

export const newUserSchema = userSchema.extend({ email });
