import { z } from "zod";

import {
  money, optionalChoice, optionalDate, optionalMoney, optionalText, requiredChoice, requiredText,
} from "@/lib/fields";
import type { Schemas } from "@/types/common";

import type { Approver, WorkflowRecord } from "./api";

const REQUIRED = "This field is required.";
const wholeNumber = z.string().trim().refine((value) => /^\d{0,4}$/.test(value), "Enter a whole number.");

const approver = z.object({
  type: z.enum(["ROLE_IN_PROJECT", "ROLE_IN_COMPANY", "USER", "DEPARTMENT_HEAD", "REPORTING_MANAGER"]),
  role_id: z.string().nullable(),
  user_id: z.string().nullable(),
  holder_rule: z.enum(["ANY", "EVERY"]),
  /** Only to show the name of a choice that was saved before. */
  name: z.string(),
}).superRefine((value, context) => {
  if (needsRole(value.type) && !value.role_id) {
    context.addIssue({ code: "custom", path: ["role_id"], message: REQUIRED });
  }
  if (value.type === "USER" && !value.user_id) {
    context.addIssue({ code: "custom", path: ["user_id"], message: REQUIRED });
  }
});

const level = z.object({
  name: optionalText(100),
  completion: z.enum(["ALL", "ANY", "MIN_N"]),
  min_approvals: wholeNumber,
  remarks_required: z.boolean(),
  allow_delegation: z.boolean(),
  sla_hours: wholeNumber,
  approvers: z.array(approver).min(1),
}).superRefine((value, context) => {
  if (value.completion === "MIN_N" && !Number(value.min_approvals)) {
    context.addIssue({ code: "custom", path: ["min_approvals"], message: REQUIRED });
  }
});

export const workflowSchema = z.object({
  doc_type: requiredChoice,
  name: requiredText(150),
  project_id: optionalChoice,
  department_id: optionalChoice,
  effective_from: optionalDate,
  effective_to: optionalDate,
  minor_change_policy: z.enum(["RESTART", "CARRY_FORWARD"]),
  rules: z.array(z.object({
    min_amount: money, max_amount: optionalMoney, levels: z.array(level).min(1),
  })).min(1),
});

export type WorkflowInput = z.input<typeof workflowSchema>;
export type WorkflowValues = z.output<typeof workflowSchema>;
type ApproverInput = z.input<typeof approver>;

export const needsRole = (type: Approver["type"]) => type.startsWith("ROLE");

export const newApprover = (): ApproverInput =>
  ({ type: "ROLE_IN_PROJECT", role_id: null, user_id: null, holder_rule: "ANY", name: "" });

export const newLevel = (): WorkflowInput["rules"][number]["levels"][number] => ({
  name: "", completion: "ALL", min_approvals: "", remarks_required: false,
  allow_delegation: true, sla_hours: "", approvers: [newApprover()],
});

export const newRule = (min_amount: string): WorkflowInput["rules"][number] =>
  ({ min_amount, max_amount: "", levels: [newLevel()] });

export function toForm(workflow?: WorkflowRecord): WorkflowInput {
  if (!workflow) {
    return {
      doc_type: "", name: "", project_id: null, department_id: null, effective_from: "",
      effective_to: "", minor_change_policy: "RESTART", rules: [newRule("0")],
    };
  }
  return {
    doc_type: workflow.doc_type, name: workflow.name, project_id: workflow.project_id,
    department_id: workflow.department_id, effective_from: workflow.effective_from ?? "",
    effective_to: workflow.effective_to ?? "",
    minor_change_policy: workflow.minor_change_policy as WorkflowInput["minor_change_policy"],
    rules: workflow.rules.map((rule) => ({
      min_amount: rule.min_amount, max_amount: rule.max_amount ?? "",
      levels: rule.levels.map((item) => ({
        name: item.name ?? "", completion: item.completion as "ALL" | "ANY" | "MIN_N",
        min_approvals: item.min_approvals?.toString() ?? "",
        remarks_required: item.remarks_required, allow_delegation: item.allow_delegation,
        sla_hours: item.sla_hours?.toString() ?? "",
        approvers: item.approvers.map((person) => ({
          type: person.type as ApproverInput["type"], role_id: person.role_id,
          user_id: person.user_id, holder_rule: person.holder_rule as "ANY" | "EVERY",
          name: person.role_name ?? person.user_name ?? "",
        })),
      })),
    })),
  };
}

/** What was typed for another choice, such as a role for "one person", is left out. */
export function toBody(values: WorkflowValues): Schemas["WorkflowCreate"] {
  return {
    ...values,
    rules: values.rules.map((rule) => ({
      ...rule,
      levels: rule.levels.map((item) => ({
        ...item,
        min_approvals: item.completion === "MIN_N" ? Number(item.min_approvals) : null,
        sla_hours: Number(item.sla_hours) || null,
        approvers: item.approvers.map(({ type, role_id, user_id, holder_rule }) => ({
          type,
          role_id: needsRole(type) ? role_id : null,
          user_id: type === "USER" ? user_id : null,
          holder_rule: needsRole(type) ? holder_rule : "ANY" as const,
        })),
      })),
    })),
  };
}
