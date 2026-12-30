import { formatNumber } from "@/utils/format";

import type { Approver, Level, Problem } from "./api";

interface ActionLook {
  label: string;
  title: string;
  hint: string;
  /** The label of the text to write, and what its button says. */
  text: string;
  submit: string;
  look?: "primary" | "danger";
  /** Asks for a colleague too. */
  person?: string;
  done: string;
}

/** Every action that the API can offer on a task. Unknown ones are not shown. */
export const ACTIONS: Record<string, ActionLook> = {
  approve: {
    label: "Approve", title: "Approve", look: "primary", text: "Remarks", submit: "Approve",
    hint: "You approve the version shown on this page.", done: "Approved.",
  },
  return: {
    label: "Return", title: "Return for correction", text: "What has to change?",
    submit: "Return", hint: "The writer can correct it and send it again.",
    done: "Returned for correction.",
  },
  reject: {
    label: "Reject", title: "Reject", look: "danger", text: "Reason", submit: "Reject",
    hint: "This is final: it cannot be sent again. Use Return if it only needs a correction.",
    done: "Rejected.",
  },
  clarification: {
    label: "Ask a question", title: "Ask the requester a question", text: "Question",
    submit: "Send question", hint: "The approval waits until the requester answers.",
    done: "Question sent.",
  },
  "clarification-reply": {
    label: "Answer", title: "Answer the question", look: "primary", text: "Answer",
    submit: "Send answer", hint: "The approver then decides.", done: "Answer sent.",
  },
  delegate: {
    label: "Pass to a colleague", title: "Pass this approval to a colleague", text: "Reason",
    submit: "Pass on", person: "Colleague", hint: "They decide on your behalf.",
    done: "Passed to your colleague.",
  },
  reassign: {
    label: "Replace approver", title: "Replace the approver", text: "Reason",
    submit: "Replace", person: "New approver",
    hint: "They need a role that may see and approve this document.", done: "Approver replaced.",
  },
};

export const TASK_STATUS: Record<string, string> = {
  PENDING: "Waiting", WAITING_REPLY: "Waiting for an answer", APPROVED: "Approved",
  REJECTED: "Rejected", RETURNED: "Returned", DELEGATED: "Passed on", REASSIGNED: "Replaced",
  CLOSED: "Not needed any more",
};

export const LEVEL_STATUS: Record<string, string> = {
  WAITING: "Not started", ACTIVE: "In progress", COMPLETED: "Approved",
  CARRIED_FORWARD: "Kept from before", STOPPED: "Stopped",
};

export const CYCLE_STATUS: Record<string, string> = {
  PENDING: "In progress", CONFIG_ERROR: "Blocked", APPROVED: "Approved", REJECTED: "Rejected",
  RETURNED: "Returned", CANCELLED: "Cancelled",
};

export const APPROVER_TYPES: { value: Approver["type"]; label: string }[] = [
  { value: "ROLE_IN_PROJECT", label: "A role in the document's project" },
  { value: "ROLE_IN_COMPANY", label: "A role in the whole company" },
  { value: "USER", label: "One person" },
  { value: "DEPARTMENT_HEAD", label: "Head of the document's department" },
  { value: "REPORTING_MANAGER", label: "Manager of the requester" },
];

export function approverWords(approver: Approver): string {
  const everyone = approver.holder_rule === "EVERY" ? "everyone with the role" : "role";
  if (approver.type === "USER") return approver.user_name ?? "Unknown person";
  if (approver.type === "ROLE_IN_PROJECT") {
    return `${approver.role_name} (${everyone} in the project)`;
  }
  if (approver.type === "ROLE_IN_COMPANY") {
    return `${approver.role_name} (${everyone} in the whole company)`;
  }
  return approver.type === "DEPARTMENT_HEAD" ? "Department head" : "The requester's manager";
}

/** Who has to say yes. Only worth saying when several people can. */
export function completionWords(level: Pick<Level, "completion" | "min_approvals">): string {
  if (level.completion === "ANY") return "One approval is enough";
  if (level.completion === "MIN_N") return `At least ${level.min_approvals} approvals`;
  return "All must approve";
}

export const levelName = (level: { level_no: number; name: string | null }) =>
  level.name ? `Level ${level.level_no}: ${level.name}` : `Level ${level.level_no}`;

export const problemWords = (problem: Problem) =>
  problem.level_no ? `Level ${problem.level_no}: ${problem.reason}` : problem.reason;

export function bandWords(rule: { min_amount: string; max_amount: string | null }): string {
  const above = Number(rule.min_amount) > 0 ? `Above ${formatNumber(rule.min_amount)}` : "";
  const upTo = rule.max_amount === null ? "" : `up to ${formatNumber(rule.max_amount)}`;
  const text = [above, upTo].filter(Boolean).join(", ") || "Every amount";
  return text.charAt(0).toUpperCase() + text.slice(1);
}
