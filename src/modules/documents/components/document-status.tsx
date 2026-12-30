import { Badge } from "@/components/ui/badge";
import { words } from "@/modules/documents/wording";

const TONES: Record<string, "ok" | "brand" | "warn" | "danger"> = {
  SUBMITTED: "brand", PENDING_APPROVAL: "brand", PARTIALLY_APPROVED: "brand",
  APPROVED: "ok", RETURNED: "warn", REJECTED: "danger",
};

export function DocumentStatus({ status }: { status: string }) {
  return <Badge tone={TONES[status] ?? "off"}>{words(status)}</Badge>;
}
