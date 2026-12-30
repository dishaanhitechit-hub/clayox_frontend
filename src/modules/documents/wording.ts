/** Turns the API's names and paths into words. Works for every type of document. */

/** Statuses every type can have. A type may add its own, which `words` can still show. */
export const STATUSES = [
  "DRAFT", "SUBMITTED", "PENDING_APPROVAL", "PARTIALLY_APPROVED", "APPROVED", "RETURNED",
  "REJECTED", "CANCELLED",
];

/** "PENDING_APPROVAL" and "pending_approval" -> "Pending approval" */
export function words(name: string): string {
  const text = name.replaceAll("_", " ").trim().toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "items[2].unit_price" -> "Items 2 › Unit price" */
export function pathWords(path: string): string {
  return path.split(".").map((part) => words(part.replace(/\[(\d+)\]/g, " $1"))).join(" › ");
}
