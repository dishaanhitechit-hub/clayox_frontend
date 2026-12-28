import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";

import { Combobox } from "@/components/combobox";
import type { Option } from "@/types/common";

const OPTIONS: Option[] = [
  { value: "1", label: "Kolkata Builders" }, { value: "2", label: "Siliguri Infra" },
];

function Picker({ load }: { load: (text: string) => Promise<Option[]> }) {
  const [client] = useState(() => new QueryClient());
  const [value, setValue] = useState<Option | null>(OPTIONS[0]!);
  return (
    <QueryClientProvider client={client}>
      <Combobox label="Company" value={value} onChange={setValue} source={["test"]} load={load} />
    </QueryClientProvider>
  );
}

it("replaces the chosen text when typing, and picks with the keyboard", async () => {
  const load = vi.fn((text: string) => Promise.resolve(
    OPTIONS.filter((option) => option.label.toLowerCase().includes(text.toLowerCase())),
  ));
  render(<Picker load={load} />);
  const input = screen.getByRole("combobox", { name: "Company" });
  await userEvent.click(input);
  await userEvent.keyboard("sil");
  expect(input).toHaveValue("sil");
  await expect.poll(() => load.mock.lastCall?.[0]).toBe("sil");
  await expect.poll(() => screen.getAllByRole("option").length).toBe(1);
  await userEvent.keyboard("{Enter}");
  expect(input).toHaveValue("Siliguri Infra");
});
