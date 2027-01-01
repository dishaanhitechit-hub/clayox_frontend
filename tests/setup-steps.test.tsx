import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { buildAccess } from "@/lib/access";
import { SetupSteps } from "@/modules/dashboard/components/setup-steps";

import { fakeServer, show } from "./company";
import { json } from "./fake-api";

const state = vi.hoisted(() => ({ admin: true }));
vi.mock("@/contexts/auth-context", () => ({ useMe: () => ({ id: "u1" }) }));
vi.mock("@/contexts/company-context", () => ({
  useCompany: () => ({
    company: { id: "c1", code: "C1", name: "Acme" },
    access: buildAccess(false, {
      is_super_admin: false, is_company_admin: state.admin, projects: [],
      company: ["products.create", "suppliers.view", "suppliers.create"],
    }),
  }),
}));

const list = (total: number) => () =>
  json({ data: [], meta: { page: 1, page_size: 1, total } });
const answers = (products: number, suppliers: number) => ({
  "GET /api/products": list(products), "GET /api/suppliers": list(suppliers),
});

beforeEach(() => { state.admin = true; localStorage.clear(); });

it("opens the first step that is not done, and shows only steps this person can do", async () => {
  fakeServer(answers(3, 0));
  show(<SetupSteps />);
  expect(await screen.findByText("1 of 2 steps done")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add a supplier", expanded: true })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open suppliers" })).toHaveAttribute("href", "/suppliers");
  await userEvent.click(screen.getByRole("button", { name: /Add the products/, expanded: false }));
  expect(screen.getByRole("link", { name: "Open products" })).toBeInTheDocument();
});

it("stays away after it was dismissed", async () => {
  fakeServer(answers(0, 0));
  show(<SetupSteps />);
  await userEvent.click(await screen.findByRole("button", { name: "Dismiss" }));
  expect(screen.queryByText(/steps done/)).not.toBeInTheDocument();
  const sent = fakeServer(answers(0, 0));
  show(<SetupSteps />);
  expect(screen.queryByText(/steps done/)).not.toBeInTheDocument();
  expect(sent).toEqual([]);
});

it("is gone when everything is done", async () => {
  const sent = fakeServer(answers(1, 1));
  show(<SetupSteps />);
  await waitFor(() => expect(sent).toHaveLength(2));
  expect(screen.queryByText(/steps done/)).not.toBeInTheDocument();
});

it("asks nothing for someone who is not an admin", () => {
  state.admin = false;
  const sent = fakeServer({});
  show(<SetupSteps />);
  expect(screen.queryByText(/steps done/)).not.toBeInTheDocument();
  expect(sent).toEqual([]);
});
