import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { OrderRecord } from "@/modules/purchase-orders/api";
import { NewOrder } from "@/modules/purchase-orders/components/order-form";
import { orderSchema, toBody, toForm } from "@/modules/purchase-orders/schemas";
import { BankDetails } from "@/modules/suppliers/components/bank-details";

import { apiError, json } from "./fake-api";
import { fakeServer, show } from "./company";

vi.mock("@/contexts/company-context", async () => (await import("./company")).companyWith(
  "suppliers.configure", "purchase_orders.create",
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
afterEach(() => vi.restoreAllMocks());

const supplier = {
  id: "s1", code: "S1", name: "Cement House", payment_terms: "30 days", row_version: 7,
  bank_account_masked: "****6789",
};
const bank = {
  account_holder: "Cement House", bank_name: "Big Bank", branch: null, ifsc: "BIGB0123456",
  account_number: "123456789", row_version: 7,
};
const CREATE = "POST /api/purchase-orders/from-requisition";
const requisition = {
  "GET /api/requisitions/r1": { document: { doc_number: "REQ/1", project: { id: "p1" } } },
  "GET /api/requisitions/r1/convertible-items": [{
    id: "line1", product_name: "Cement", unit_code: "BAG", balance: "30.000",
    est_unit_price: "380.00", tax_rate: "18.00", description: null, specification: null,
  }],
  "GET /api/purchase-orders/suppliers": () => json({ data: [supplier], meta: { page: 1, page_size: 25, total: 1 } }),
};

describe("a new purchase order", () => {
  async function fill() {
    expect(await screen.findByText(/REQ\/1 · up to 30 BAG/)).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText("Supplier"));
    await userEvent.click(await screen.findByRole("option", { name: /Cement House/ }));
  }
  const save = () => userEvent.click(screen.getByRole("button", { name: "Save draft" }));

  it("lets the API refuse too much, and retries with the same key", async () => {
    const answers = [
      () => apiError(409, "QUANTITY_EXCEEDS_BALANCE", "The approved quantity is not enough.",
        { "items.0.quantity": ["Only 30 BAG can be ordered."] }),
      () => { throw new Error("connection lost"); },
      () => json({ data: { document: { id: "o1", doc_number: "PO/1" } } }, 201),
    ];
    const sent = fakeServer({ ...requisition, [CREATE]: () => answers.shift()!() });
    show(<NewOrder requisitionId="r1" />);
    await fill();
    const quantity = screen.getByLabelText("Quantity (BAG)");
    expect(quantity).toHaveValue("30");
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "40");
    await save();
    await waitFor(() => expect(quantity).toBeInvalid());
    expect(screen.getByRole("alert")).toHaveTextContent("Line 1, quantity: Only 30 BAG can be ordered.");

    await userEvent.clear(quantity);
    await userEvent.type(quantity, "30");
    await save();
    await waitFor(() => expect(sent.filter((item) => item.method === "POST")).toHaveLength(2));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save draft" })).toBeEnabled());
    await save();
    await waitFor(() => expect(sent.filter((item) => item.method === "POST")).toHaveLength(3));

    const posts = sent.filter((item) => item.method === "POST");
    const keys = new Set(posts.map((item) => item.headers.get("Idempotency-Key")));
    expect(keys.size).toBe(1);
    expect([...keys][0]).toMatch(/^[0-9a-f]{32}$/);
    // Text all the way: a JSON number could lose digits.
    expect(posts[2]!.body).toMatchObject({ supplier_id: "s1", payment_terms: "30 days", items: [
      { requisition_item_id: "line1", quantity: "30", unit_price: "380", discount: "0", gst_rate: "18" },
    ] });
  });

  it("takes an issued line out with 0", () => {
    const order = {
      supplier: { id: "s1" }, items: [{
        requisition_item_id: "line1", quantity: "60.000", unit_price: "375.00", discount: "0.00",
        gst_rate: "18.00", issued_quantity: "60.000", available_quantity: "90.000",
        product_name: "Cement", unit_code: "BAG", requisition_number: "REQ/1",
      }],
    } as unknown as OrderRecord;
    const form = toForm(order);
    expect(form.items[0]!.shown.issued).toBe(true);
    form.items[0]!.quantity = "0";
    const body = toBody(orderSchema.parse(form));
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({ requisition_item_id: "line1", quantity: "0" });
    expect(body.items[0]).not.toHaveProperty("shown");
  });
});

describe("bank details", () => {
  it("are asked for only when the person wants to see them, and are never kept", async () => {
    const path = "/api/suppliers/s1/bank-details";
    const sent = fakeServer({ "GET /api/suppliers/s1": supplier, [`GET ${path}`]: bank });
    const client = show(<BankDetails supplierId="s1" />);
    const button = await screen.findByRole("button", { name: "Show the full details" });
    expect(sent.filter((item) => item.path === path)).toHaveLength(0);

    await userEvent.click(button);
    expect(await screen.findByText("123456789")).toBeInTheDocument();
    expect(sent.filter((item) => item.path === path)).toHaveLength(1);
    const kept = client.getQueryCache().getAll().map((query) => query.state.data);
    expect(JSON.stringify(kept)).not.toContain("123456789");
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain("123456789");

    await userEvent.click(screen.getByRole("button", { name: "Hide" }));
    expect(screen.queryByText("123456789")).not.toBeInTheDocument();
  });
});
