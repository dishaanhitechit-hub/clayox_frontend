import { z } from "zod";

import { optionalText, requiredText } from "@/lib/fields";

export const roleSchema = z.object({
  name: requiredText(100),
  description: optionalText(500),
  permissions: z.array(z.string()),
});
