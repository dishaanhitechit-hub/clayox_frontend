/** "PENDING_APPROVAL" and "pending_approval" -> "Pending approval" */
export function words(name: string): string {
  const text = name.replaceAll("_", " ").trim().toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
