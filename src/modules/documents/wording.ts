/** Turns the API's names and paths into words. Works for every type of document. */
import { words } from "@/lib/words";

/** Statuses every type can have. A type may add its own, see below. */
export const STATUSES = [
  "DRAFT", "SUBMITTED", "PENDING_APPROVAL", "PARTIALLY_APPROVED", "APPROVED", "RETURNED",
  "REJECTED", "CANCELLED",
];
export const REQUISITION_STATUSES = [...STATUSES, "PARTIALLY_CONVERTED", "FULLY_CONVERTED"];
export const ORDER_STATUSES = [...STATUSES, "ISSUED", "REVISING"];
/** Documents that nobody has to approve: a draft is confirmed, and that is final. */
export const STOCK_STATUSES = ["DRAFT", "CONFIRMED", "CANCELLED"];
export const GATE_STATUSES = ["DRAFT", "CLOSED", "CANCELLED"];
export const DISPATCH_STATUSES = ["DRAFT", "DISPATCHED", "DELIVERED", "CANCELLED"];
export const ALL_STATUSES = [...new Set([
  ...REQUISITION_STATUSES, ...ORDER_STATUSES, ...STOCK_STATUSES, ...GATE_STATUSES,
  ...DISPATCH_STATUSES,
])];

const PLAINER: Record<string, string> = {
  SUBMITTED: "Waiting: no approver found", PARTIALLY_CONVERTED: "Partly ordered",
  FULLY_CONVERTED: "Fully ordered", REVISING: "Being changed", CLOSED: "Truck left",
  DISPATCHED: "On the way",
};

export const statusWords = (status: string) => PLAINER[status] ?? words(status);

/** "items[2].unit_price" -> "Items 2 › Unit price" */
export function pathWords(path: string): string {
  return path.split(".").map((part) => words(part.replace(/\[(\d+)\]/g, " $1"))).join(" › ");
}

/** Types with their own page. Every other type uses the general one. */
const PAGES: Record<string, string> = {
  REQUISITION: "/requisitions", PURCHASE_ORDER: "/purchase-orders",
  GATE_ENTRY: "/gate-entries", GRN: "/grns", GOODS_ISSUE: "/goods-issues",
  STOCK_ADJUSTMENT: "/stock-adjustments", DISPATCH: "/dispatches",
};

const ABOUT_STOCK = ["GATE_ENTRY", "GRN", "GOODS_ISSUE", "STOCK_ADJUSTMENT", "DISPATCH"];
/** These have no amount and no approval. */
export const isAboutStock = (docType: string) => ABOUT_STOCK.includes(docType);

export const documentHref = (docType: string, id: string) =>
  `${PAGES[docType] ?? "/documents"}/${id}`;
