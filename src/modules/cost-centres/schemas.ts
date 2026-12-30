import { z } from "zod";

import { optionalChoice, optionalMoney, optionalText, requiredText } from "@/lib/fields";

export const costCentreSchema = z.object({
  code: requiredText(30),
  name: requiredText(200),
  project_id: optionalChoice,
  budget: optionalMoney,
  description: optionalText(2000),
});
