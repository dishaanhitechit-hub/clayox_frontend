import { z } from "zod";

import { optionalChoice, optionalText, requiredText } from "@/lib/fields";

export const projectSchema = z.object({
  name: requiredText(200),
  location: optionalText(300),
  start_date: optionalChoice,
  end_date: optionalChoice,
  description: optionalText(2000),
});

export const newProjectSchema = projectSchema.extend({ code: requiredText(20) });
