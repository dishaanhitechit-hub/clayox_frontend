import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { MoreMenu } from "@/components/ui/more-menu";
import { Details, FoldedSection } from "@/components/ui/section";

it("runs an action from the menu, and draws no menu without actions", async () => {
  const run = vi.fn();
  const { rerender } = render(<MoreMenu items={[false, { label: "Deactivate", onClick: run }]} />);
  await userEvent.click(screen.getByRole("button", { name: "More actions" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Deactivate" }));
  await waitFor(() => expect(run).toHaveBeenCalledOnce());
  rerender(<MoreMenu items={[false]} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("keeps a folded part closed until it is opened", async () => {
  render(<FoldedSection title="History">Created by Meera</FoldedSection>);
  expect(screen.queryByText("Created by Meera")).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "History", expanded: false }));
  expect(screen.getByText("Created by Meera")).toBeInTheDocument();
});

it("leaves out what is not filled in", () => {
  render(<Details items={[["Phone", null], ["Ends", "—"], ["Job title", "Buyer"]]} />);
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["Job title"]);
});
