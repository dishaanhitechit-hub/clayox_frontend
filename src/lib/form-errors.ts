/** Turns an API error into messages next to the right form fields. */
import { get, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";

import { words } from "@/lib/words";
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
  /** Error codes that, like a changed row_version, need a reload first. */
  outdated?: string[];
}

/** What one row of a list is called. */
const ROWS: Record<string, string> = {
  items: "line", rules: "amount band", levels: "level", approvers: "approver",
};

/** "items.0.unit_price" -> "Line 1, unit price" */
export function describePath(path: string): string {
  const parts: string[] = [];
  const names = path.split(".");
  names.forEach((name, index) => {
    if (/^\d+$/.test(name)) {
      parts.pop(); // the list's own name
      parts.push(`${ROWS[names[index - 1] ?? ""] ?? "row"} ${Number(name) + 1}`);
    } else {
      parts.push(words(name.replace(/_id$/, "")).toLowerCase());
    }
  });
  const text = parts.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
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
  if (rules.outdated?.includes(error.code)) {
    return { message: error.message, outdated: true, reference: null };
  }
  const values = form.getValues();
  const names = Object.keys(values);
  const field = rules.codes?.[error.code];
  if (field && names.includes(field)) {
    form.setError(field as Path<T>, { type: "server", message: error.message },
      { shouldFocus: true });
    return null;
  }

  const top: string[] = [];
  let shown = 0;
  const mark = (path: string, message: string) => {
    form.setError(path as Path<T>, { type: "server", message }, { shouldFocus: shown === 0 });
    shown += 1;
  };
  for (const [path, messages] of Object.entries(error.fields)) {
    const message = messages.join(" ");
    const name = path.split(".")[0] ?? "";
    const inRow = path !== name && typeof (get(values, name) as unknown[])?.[0] === "object";
    if (inRow) {
      // In a long list the marked line may be out of sight, so it is named at the top too.
      if (get(values, path) !== undefined) mark(path, message);
      top.push(`${describePath(path)}: ${message}`);
    } else if (names.includes(name)) {
      mark(name, message);
    } else {
      top.push(path ? `${describePath(path)}: ${message}` : message);
    }
  }
  if (shown > 0 && top.length === 0) return null;
  return {
    message: top.length > 0 ? top.join("\n") : error.message,
    outdated: false,
    reference: error.status >= 500 ? error.correlationId : null,
  };
}
