import { Badge } from "@/components/ui/badge";
import { statusWords } from "@/modules/documents/wording";

const TONES: Record<string, "ok" | "brand" | "warn" | "danger"> = {
  SUBMITTED: "brand", PENDING_APPROVAL: "brand", PARTIALLY_APPROVED: "brand",
  APPROVED: "ok", PARTIALLY_CONVERTED: "ok", FULLY_CONVERTED: "ok", ISSUED: "ok",
  CONFIRMED: "ok", CLOSED: "ok", DELIVERED: "ok", DISPATCHED: "brand",
  REVISING: "warn", RETURNED: "warn", REJECTED: "danger",
};

export function DocumentStatus({ status }: { status: string }) {
  return <Badge tone={TONES[status] ?? "off"}>{statusWords(status)}</Badge>;
}
