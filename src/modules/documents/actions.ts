import { ApiError } from "@/services/api-error";

/**
 * For creating a document with an Idempotency-Key. If an earlier try was saved but its answer
 * got lost, and the form was changed since, the API refuses the key. Say what that means.
 */
export async function createOnce<T>(create: () => Promise<T>): Promise<T> {
  try {
    return await create();
  } catch (error) {
    if (error instanceof ApiError && error.code === "IDEMPOTENCY_KEY_REUSED") {
      throw new ApiError(error.status, error.code, "An earlier try was already saved, before "
        + "your last changes. Open it from the list and make the changes there.");
    }
    throw error;
  }
}
