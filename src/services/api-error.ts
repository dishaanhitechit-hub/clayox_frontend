/** The one error type the app deals with, whatever went wrong with a request. */
export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    readonly status: number, // 0: no answer from the server
    readonly code: string,
    message: string,
    readonly fields: FieldErrors = {},
    readonly correlationId: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const NETWORK_ERROR = "NETWORK_ERROR";
export const SERVER_UNAVAILABLE = "SERVER_UNAVAILABLE";

export function networkError(): ApiError {
  return new ApiError(
    0, NETWORK_ERROR, "Could not reach the server. Check your connection and try again.",
  );
}

export async function errorFromResponse(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const error = isRecord(body) && isRecord(body.error) ? body.error : null;
  if (!error) {
    // Not from our API: usually the proxy saying that the API is not running.
    return new ApiError(
      response.status, SERVER_UNAVAILABLE, "The server is not available. Try again in a moment.",
    );
  }
  const code = typeof error.code === "string" ? error.code : "HTTP_ERROR";
  const message = response.status === 429
    ? tooManyRequests(response.headers.get("Retry-After"))
    : response.status === 413 ? "This file is too large."
    : typeof error.message === "string" ? error.message : "Something went wrong.";
  const id = typeof error.correlation_id === "string" ? error.correlation_id : null;
  return new ApiError(response.status, code, message, flattenFields(error.fields), id);
}

/** The API's own text for this is a rate-limit rule such as "5 per 15 minute". */
function tooManyRequests(retryAfter: string | null): string {
  const seconds = Number(retryAfter);
  if (!retryAfter || !Number.isFinite(seconds) || seconds <= 0) {
    return "Too many attempts. Wait a little and try again.";
  }
  if (seconds < 60) return "Too many attempts. Try again in less than a minute.";
  const minutes = Math.ceil(seconds / 60);
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

const LOCATIONS = new Set(["json", "query", "form", "headers", "path"]);

/**
 * Format checks answer {json: {email: [...]}}, business checks {email: [...]}.
 * Both become {email: [...]}; nested items become {"items.0.name": [...]}.
 */
export function flattenFields(fields: unknown): FieldErrors {
  const result: FieldErrors = {};
  const add = (path: string, value: unknown) => {
    if (typeof value === "string") (result[path] ??= []).push(value);
    else if (Array.isArray(value)) value.forEach((item) => add(path, item));
    else if (isRecord(value)) {
      for (const [key, item] of Object.entries(value)) {
        // "_schema" is about the record as a whole, not a field.
        add(key === "_schema" ? path : path ? `${path}.${key}` : key, item);
      }
    }
  };
  if (!isRecord(fields)) return result;
  for (const [key, value] of Object.entries(fields)) {
    add(key === "_schema" || (LOCATIONS.has(key) && isRecord(value)) ? "" : key, value);
  }
  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function messageOf(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Try again.";
  return Object.values(error.fields).flat().join(" ") || error.message;
}
