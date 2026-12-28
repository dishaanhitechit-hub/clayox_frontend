/** Turns an API error into messages next to the right form fields. */
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

import { ApiError, messageOf } from "@/services/api-error";

export interface FormProblem {
  message: string;
  /** Someone saved this record after it was opened here. */
  outdated: boolean;
  reference: string | null;
}

export interface ErrorRules {
  /** The form sends row_version. */
  versioned?: boolean;
  /** Error codes that are about one field, e.g. {CODE_IN_USE: "code"}. */
  codes?: Record<string, string>;
}

/** Returns what could not be shown next to a field, for the top of the form. */
export function showApiError<T extends FieldValues, C, O>(
  error: unknown, form: UseFormReturn<T, C, O>, rules: ErrorRules = {},
): FormProblem | null {
  if (!(error instanceof ApiError)) {
    return { message: messageOf(error), outdated: false, reference: null };
  }
  if (error.status === 409 && error.code === "CONFLICT" && rules.versioned) {
    return {
      message: "This was changed by someone else after you opened it. Your changes were not saved. "
        + "Reload to see the latest version.",
      outdated: true,
      reference: null,
    };
  }
  const names = Object.keys(form.getValues());
  const field = rules.codes?.[error.code];
  if (field && names.includes(field)) {
    form.setError(field as Path<T>, { type: "server", message: error.message },
      { shouldFocus: true });
    return null;
  }

  const unplaced: string[] = [];
  let shown = 0;
  for (const [path, messages] of Object.entries(error.fields)) {
    const name = path.split(".")[0] ?? "";
    if (names.includes(name)) {
      form.setError(name as Path<T>, { type: "server", message: messages.join(" ") },
        { shouldFocus: shown === 0 });
      shown += 1;
    } else {
      unplaced.push(...messages);
    }
  }
  if (shown > 0 && unplaced.length === 0) return null;
  return {
    message: unplaced.length > 0 ? unplaced.join(" ") : error.message,
    outdated: false,
    reference: error.status >= 500 ? error.correlationId : null,
  };
}
