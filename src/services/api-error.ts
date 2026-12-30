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
  const message = response.status === 413 ? "This file is too large."
    : typeof error.message === "string" ? error.message : "Something went wrong.";
  const id = typeof error.correlation_id === "string" ? error.correlation_id : null;
  return new ApiError(response.status, code, message, readFields(error.fields), id);
}

/** The API answers {"email": [...], "items.0.quantity": [...], "_schema": [...]}. */
export function readFields(fields: unknown): FieldErrors {
  if (!isRecord(fields)) return {};
  return Object.fromEntries(Object.entries(fields).map(([path, messages]) => [
    path === "_schema" ? "" : path, // about the record as a whole, not a field
    (Array.isArray(messages) ? messages : [messages]).map(String),
  ]));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function messageOf(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Try again.";
  return Object.values(error.fields).flat().join(" ") || error.message;
}
