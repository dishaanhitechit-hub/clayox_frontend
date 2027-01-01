import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { DispatchRecord, PendingOrder } from "@/modules/inventory/api";
import { DispatchDetail, NewDispatch } from "@/modules/inventory/components/dispatches";
import { NewGrn } from "@/modules/inventory/components/grns";
import {
  adjustmentBody, adjustmentSchema, dispatchBody, dispatchForm, dispatchSchema, grnFields,
  grnForm, grnSchema, linesFromOrder, linesOfOrder, newLine, voucherForm,
} from "@/modules/inventory/schemas";

import { fakeServer, show } from "./company";
import { apiError, json } from "./fake-api";

const push = vi.hoisted(() => vi.fn());
vi.mock("@/contexts/company-context", async () => (await import("./company")).companyWith(
  "dispatches.create", "dispatches.view", "dispatches.deliver", "grns.create",
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => "/" }));
afterEach(() => vi.restoreAllMocks());

const list = (...rows: unknown[]) =>
  () => json({ data: rows, meta: { page: 1, page_size: 25, total: rows.length } });
const project = { id: "p1", code: "P1", name: "Tower" };
const store = { id: "l1", code: "L1", name: "Main store", project, address: null, is_active: true, row_version: 1 };
const plant = { ...store, id: "l2", code: "L2", name: "Plant yard" };
const truck = {
  id: "v1", number: "WB23A1234", kind: "Tipper", transporter: { id: "t1", name: "Fast Roads" },
  capacity_kg: null, tare_kg: "9500.000", is_active: true, row_version: 1,
};
const document = {
  id: "d1", doc_type: "DISPATCH", doc_type_label: "Dispatch", doc_number: "DSP/1", title: "x",
  module: "dispatches", project, department_id: null, status: "DISPATCHED", current_revision: 1,
  amount: "0.00", currency: "INR", created_by: { id: "u1", full_name: "Asha" },
  created_at: "2027-01-01T10:00:00Z", updated_at: "2027-01-01T10:00:00Z", row_version: 4,
  available_actions: ["deliver", "cancel"],
};
const trip = {
  document, kind: "CUSTOMER", from_location: store, to_location: null, supplier: null,
  customer: { id: "c1", code: "C1", name: "Builders" }, vehicle: truck, driver: null,
  transporter: null, gross_kg: null, tare_kg: null, net_kg: null, weight_kg: "500.000",
  expected_on: null, dispatched_at: "2027-01-01T10:00:00Z", delivered_at: null,
  purchase_order_id: null, delivery_address: null, challan_no: null, eway_bill_no: null,
  lr_no: null, remarks: null, received_by: null, items: [{
    id: "i1", line_no: 1, product_id: "pr1", product_code: "CEM", product_name: "Cement",
    unit_id: "un1", unit_code: "BAG", quantity: "10.000", weight_kg: "500.000",
    po_item_id: null, received_quantity: null, received_weight_kg: null,
  }],
} as unknown as DispatchRecord;
const order: PendingOrder = {
  id: "o1", doc_number: "PO/1", project, expected_delivery: null,
  supplier: { id: "s1", code: "S1", name: "Cement House", gstin: null },
  items: [{ po_item_id: "pi1", product_id: "pr1", product_code: "CEM", product_name: "Cement",
    unit_id: "un1", unit_code: "BAG", ordered: "80.000", received: "30.000", pending: "50.000" }],
};
const pick = async (label: string, option: RegExp) => {
  await userEvent.click(screen.getByLabelText(new RegExp(`^${label}( \\(optional\\))?$`)));
  await userEvent.click(await screen.findByRole("option", { name: option }));
};

describe("a dispatch", () => {
  it("is sent with its truck, and shows where stock is missing", async () => {
    const sent = fakeServer({
      "GET /api/stock/locations": list(store, plant), "GET /api/transport/vehicles": list(truck),
      "GET /api/dispatches/customers": list({ id: "c1", code: "C1", name: "Builders", address: "1 Park Street" }),
      "GET /api/products": list({ id: "pr1", code: "CEM", name: "Cement", unit_id: "un1", unit_code: "BAG" }),
      "POST /api/dispatches": () => apiError(422, "VALIDATION_ERROR", "Some fields are not valid.",
        { "items.0.weight_kg": ["Enter the weight in kg."] }),
    });
    show(<NewDispatch />);
    await pick("From store", /Main store/);
    await pick("Customer", /Builders/);
    expect(screen.getByLabelText(/Delivery address/)).toHaveValue("1 Park Street");
    await pick("Truck", /WB23A1234/);
    expect(screen.getByLabelText(/Empty truck/)).toHaveValue("9500"); // known from the list
    await pick("Product", /Cement/);
    await userEvent.type(screen.getByLabelText("Quantity"), "10");
    await userEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(screen.getByLabelText(/^Weight/)).toBeInvalid());
    const post = sent.find((item) => item.method === "POST")!;
    expect(post.headers.get("Idempotency-Key")).toMatch(/^[0-9a-f]{32}$/);
    expect(post.body).toMatchObject({
      kind: "CUSTOMER", from_location_id: "l1", customer_id: "c1", to_location_id: null,
      vehicle_id: "v1", transporter_id: "t1", tare_kg: "9500",
      items: [{ product_id: "pr1", unit_id: "un1", quantity: "10", weight_kg: null }],
    });
  });

  it("writes down what the customer received", async () => {
    const sent = fakeServer({
      "GET /api/dispatches/d1": trip, "GET /api/documents/d1/attachments": [],
      "POST /api/dispatches/d1/deliver": trip,
    });
    show(<DispatchDetail dispatchId="d1" />);
    await userEvent.click(await screen.findByRole("button", { name: "Mark as delivered" }));
    const dialog = within(await screen.findByRole("dialog"));
    await userEvent.type(dialog.getByLabelText("Received by"), "Ravi");
    const weight = dialog.getByLabelText("Weight (kg)");
    await userEvent.clear(weight);
    await userEvent.type(weight, "490");
    await userEvent.click(dialog.getByRole("button", { name: "Mark as delivered" }));
    await waitFor(() => expect(sent.find((item) => item.method === "POST")?.body).toEqual({
      row_version: 4, received_by: "Ravi",
      items: [{ id: "i1", received_quantity: "10", received_weight_kg: "490" }],
    }));
  });

  it("does not show an amount or approvals", async () => {
    fakeServer({ "GET /api/dispatches/d1": trip, "GET /api/documents/d1/attachments": [] });
    show(<DispatchDetail dispatchId="d1" />);
    expect(await screen.findByText("DSP/1")).toBeInTheDocument();
    expect(screen.queryByText("Amount")).not.toBeInTheDocument();
    expect(screen.queryByText(/Approval/)).not.toBeInTheDocument();
  });

  it("sends only the fields of its kind", () => {
    const body = dispatchBody(dispatchSchema.parse({
      ...dispatchForm(), kind: "INBOUND", vehicle_id: "v1", purchase_order_id: "o1",
      to_location_id: "l1", customer_id: "left over", items: linesOfOrder(order),
    }));
    expect(body).toMatchObject({ customer_id: null, purchase_order_id: "o1", items: [
      { po_item_id: "pi1", quantity: "50", weight_kg: null }] });
    expect(body.items[0]).not.toHaveProperty("product_id");
    const missing = dispatchSchema.safeParse({ ...dispatchForm(), vehicle_id: "v1" });
    expect(missing.error?.issues.map((issue) => issue.path[0])).toEqual(
      expect.arrayContaining(["items"]));
  });
});

describe("a goods receipt", () => {
  it("starts with what is on the truck", async () => {
    const coming = { ...trip, kind: "TRANSFER", customer: null, to_location: plant };
    const sent = fakeServer({
      "GET /api/grns/incoming": list(coming),
      "POST /api/grns": { document: { id: "g1", doc_number: "GRN/1" } },
    });
    show(<NewGrn />);
    await pick("Truck on its way", /WB23A1234/);
    expect(screen.getByLabelText("Arrived (BAG)")).toHaveValue("10");
    expect(screen.getByText("Goes into Plant yard, Tower.")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Rejected/), "1");
    await userEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(screen.getByLabelText("Why rejected")).toBeInvalid());
    await userEvent.type(screen.getByLabelText("Why rejected"), "Torn");
    await userEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/grns/g1"));
    const body = sent.find((item) => item.method === "POST")!.body;
    expect(body).toMatchObject({ dispatch_id: "d1", items: [{
      source_item_id: "i1", quantity: "10", rejected_quantity: "1", reject_reason: "Torn",
      weight_kg: "500" }] });
    expect(body).not.toHaveProperty("location_id");
  });

  it("starts with what is still to come of an order", () => {
    const values = grnSchema.parse({
      ...grnForm(), purchase_order_id: "o1", location_id: "l1", items: linesFromOrder(order) });
    expect(grnFields(values).items).toEqual([{ source_item_id: "pi1", quantity: "50",
      rejected_quantity: "0", reject_reason: null, weight_kg: null }]);
    expect(grnSchema.safeParse({ ...grnForm(), purchase_order_id: "o1", items: linesFromOrder(order) })
      .error?.issues[0]?.path).toEqual(["location_id"]);
  });
});

it("an adjustment can take stock away, and needs a reason", () => {
  const line = { ...newLine(), product_id: "pr1", unit_id: "un1", quantity: "-5.5" };
  const form = { ...voucherForm(), location_id: "l1", purpose: "Counted", items: [line] };
  const body = adjustmentBody(adjustmentSchema.parse(form));
  expect(body).toEqual({ location_id: "l1", purpose: "Counted", remarks: null, items: [
    { product_id: "pr1", unit_id: "un1", quantity: "-5.5", weight_kg: null }] });
  expect(adjustmentSchema.safeParse({ ...form, purpose: "" }).success).toBe(false);
});
