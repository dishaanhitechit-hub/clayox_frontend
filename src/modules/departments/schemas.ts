import { z } from "zod";

import { optionalChoice, requiredText } from "@/lib/fields";

export const departmentSchema = z.object({
  name: requiredText(150),
  head_user_id: optionalChoice,
  is_active: z.boolean(),
});
