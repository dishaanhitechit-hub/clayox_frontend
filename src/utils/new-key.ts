/** A random text for the Idempotency-Key header: a retry with it creates nothing twice. */
export function newKey(): string {
  // crypto.randomUUID is missing on pages without https.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0")).join("");
}
