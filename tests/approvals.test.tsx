import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Task } from "@/modules/approvals/api";
import { ApprovalPanel } from "@/modules/approvals/components/approval-panel";
import { newApprover, newLevel, newRule, toBody, workflowSchema } from "@/modules/approvals/schemas";
import type { DocumentRecord } from "@/modules/documents/api";

import { apiError } from "./fake-api";
import { fakeServer, show } from "./company";

vi.mock("@/contexts/company-context", async () => (await import("./company")).companyWith());
vi.mock("@/contexts/auth-context", () => ({ useMe: () => ({ id: "me", companies: [] }) }));
afterEach(() => vi.restoreAllMocks());

const person = (id: string) => ({ id, full_name: `Person ${id}` });
const document = {
  id: "d1", current_revision: 3, created_by: person("writer"),
} as DocumentRecord;
const task = (change: Partial<Task>): Task => ({
  id: "t1", level_no: 1, level_count: 2, level_name: null, status: "PENDING",
  assignee: person("me"), on_behalf_of: null, remarks: null, question: null, answer: null,
  assigned_at: "2026-12-30T07:00:00Z", due_at: null, acted_at: null, instance_id: "i1",
  requester: person("writer"), cycle_no: 1, remarks_required: false,
  // The task can already know a newer revision than the page shows.
  document: { current_revision: 4 } as Task["document"],
  available_actions: ["approve", "return"], ...change,
});
const APPROVE = "POST /api/approvals/tasks/t1/approve";

describe("the approval on a document's page", () => {
  it("offers exactly the actions of the API", async () => {
    fakeServer({ "GET /api/approvals/tasks": [task({})] });
    show(<ApprovalPanel document={document} />);
    await screen.findByText("This needs your approval");
    expect(screen.getAllByRole("button").map((button) => button.textContent))
      .toEqual(["Approve", "Return"]);
  });

  it("sends the revision that is on the page, not the newest one", async () => {
    const sent = fakeServer({
      "GET /api/approvals/tasks": [task({})],
      [APPROVE]: task({ status: "APPROVED" }),
    });
    show(<ApprovalPanel document={document} />);
    await userEvent.click(await screen.findByRole("button", { name: "Approve" }));
    const buttons = screen.getAllByRole("button", { name: "Approve" });
    await userEvent.click(buttons.at(-1)!);
    await waitFor(() => expect(sent.find((item) => item.method === "POST")?.body)
      .toEqual({ revision_no: 3, remarks: null }));
  });

  it("asks to reload when the document has changed", async () => {
    const sent = fakeServer({
      "GET /api/approvals/tasks": [task({})],
      [APPROVE]: () => apiError(409, "REVISION_CHANGED", "The document has changed."),
    });
    show(<ApprovalPanel document={document} />);
    await userEvent.click(await screen.findByRole("button", { name: "Approve" }));
    await userEvent.click(screen.getAllByRole("button", { name: "Approve" }).at(-1)!);
    expect(await screen.findByRole("alert")).toHaveTextContent("The document has changed.");
    await userEvent.click(screen.getByRole("button", { name: "Reload" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(sent.filter((item) => item.method === "POST")).toHaveLength(1);
  });

  it("needs a reason to return it", async () => {
    const sent = fakeServer({
      "GET /api/approvals/tasks": [task({})],
    });
    show(<ApprovalPanel document={document} />);
    await userEvent.click(await screen.findByRole("button", { name: "Return" }));
    await userEvent.click(screen.getAllByRole("button", { name: "Return" }).at(-1)!);
    expect(await screen.findByLabelText("What has to change?")).toBeInvalid();
    expect(sent.some((item) => item.method === "POST")).toBe(false);
  });

  it("lets the writer answer a question", async () => {
    fakeServer({ "GET /api/approvals/tasks": [task({
      status: "WAITING_REPLY", assignee: person("boss"), question: "Why so much?",
      available_actions: ["clarification-reply"],
    })] });
    show(<ApprovalPanel document={document} />);
    expect(await screen.findByText("Person boss asks you a question")).toBeInTheDocument();
    expect(screen.getByText("Why so much?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Answer" })).toBeInTheDocument();
  });

  it("offers only the people the API names, without the right to see users", async () => {
    const sent = fakeServer({
      "GET /api/approvals/tasks": [task({ available_actions: ["delegate"] })],
      "GET /api/approvals/tasks/t1/candidates": [{ ...person("two"), job_title: "Head" }],
      "POST /api/approvals/tasks/t1/delegate": task({ status: "DELEGATED" }),
    });
    show(<ApprovalPanel document={document} />);
    await userEvent.click(await screen.findByRole("button", { name: "Pass to a colleague" }));
    await userEvent.click(screen.getByLabelText("Colleague"));
    await userEvent.click(await screen.findByRole("option", { name: /Person two/ }));
    await userEvent.type(screen.getByLabelText("Reason"), "On leave");
    await userEvent.click(screen.getByRole("button", { name: "Pass on" }));
    await waitFor(() => expect(sent.find((item) => item.method === "POST")?.body)
      .toEqual({ revision_no: 3, remarks: "On leave", user_id: "two" }));
    expect(sent.some((item) => item.path === "/api/users")).toBe(false);
  });
});

describe("a workflow", () => {
  const values = (approver: object, level: object = {}) => ({
    doc_type: "REQUISITION", name: "All", project_id: null, department_id: null,
    effective_from: "", effective_to: "", minor_change_policy: "RESTART",
    rules: [{ ...newRule("0"), max_amount: "50,000",
      levels: [{ ...newLevel(), ...level, approvers: [{ ...newApprover(), ...approver }] }] }],
  });

  it("is sent without what belongs to another choice", () => {
    const body = toBody(workflowSchema.parse(values(
      { type: "USER", user_id: "u1", role_id: "old", holder_rule: "EVERY", name: "Paul" },
      { min_approvals: "2", sla_hours: "24" },
    )));
    expect(body).toMatchObject({ effective_from: null, rules: [{
      min_amount: "0", max_amount: "50000", levels: [{
        min_approvals: null, sla_hours: 24,
        approvers: [{ type: "USER", role_id: null, user_id: "u1", holder_rule: "ANY" }],
      }],
    }] });
    expect(JSON.stringify(body)).not.toContain("Paul");
  });

  it("needs a role or a person where the choice asks for one", () => {
    expect(workflowSchema.safeParse(values({ type: "ROLE_IN_PROJECT" })).success).toBe(false);
    expect(workflowSchema.safeParse(values({ type: "USER" })).success).toBe(false);
    expect(workflowSchema.safeParse(values({ type: "DEPARTMENT_HEAD" })).success).toBe(true);
  });
});
