import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { ApiError } from "@/services/api-error";

const error = (status: number, code: string, fields = {}) =>
  new ApiError(status, code, `Message of ${code}`, fields, "ref-1");

interface Item { name: string; code: string; row_version: number }

function ItemForm({ item, save, onReload }: {
  item: Item; save: (values: object) => Promise<unknown>; onReload?: () => Promise<void>;
}) {
  const form = useForm({ defaultValues: { name: item.name, code: item.code } });
  return (
    <Form form={form} submit="Save" onReload={onReload} codes={{ CODE_IN_USE: "code" }}
      onSubmit={(values) => save({ ...values, row_version: item.row_version })}>
      <TextField control={form.control} name="name" label="Name" />
      <TextField control={form.control} name="code" label="Code" />
    </Form>
  );
}

const first: Item = { name: "Old name", code: "A1", row_version: 1 };
const save = () => userEvent.click(screen.getByRole("button", { name: "Save" }));

describe("errors in a form", () => {
  it("go to their fields, and the first one gets the cursor", async () => {
    render(<ItemForm item={first} save={() => Promise.reject(error(422, "VALIDATION_ERROR",
      { name: ["Too short."], code: ["Not allowed."] }))} />);
    await save();
    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Too short.");
    expect(screen.getByLabelText("Code")).toHaveAccessibleDescription("Not allowed.");
    expect(screen.getByLabelText("Name")).toBeInvalid();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("with a known code go to the field they are about", async () => {
    render(<ItemForm item={first} save={() => Promise.reject(error(409, "CODE_IN_USE"))} />);
    await save();
    expect(screen.getByLabelText("Code")).toHaveAccessibleDescription("Message of CODE_IN_USE");
  });

  it("about something not in the form are shown at the top", async () => {
    render(<ItemForm item={first} save={() => Promise.reject(error(422, "VALIDATION_ERROR",
      { assignments: ["A role was not found."] }))} />);
    await save();
    expect(screen.getByRole("alert")).toHaveTextContent("A role was not found.");
  });

  it("of the server show a reference to report", async () => {
    render(<ItemForm item={first} save={() => Promise.reject(error(500, "SERVER_ERROR"))} />);
    await save();
    expect(screen.getByRole("alert")).toHaveTextContent("Reference: ref-1");
  });

  it("disappear when saving works", async () => {
    const submit = vi.fn().mockRejectedValueOnce(error(400, "X")).mockResolvedValueOnce(null);
    render(<ItemForm item={first} save={submit} />);
    await save();
    await save();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("a record that someone else changed", () => {
  const second: Item = { name: "Their name", code: "A1", row_version: 2 };

  it("is not overwritten: the person must reload first", async () => {
    const submit = vi.fn()
      .mockRejectedValueOnce(error(409, "CONFLICT")).mockResolvedValueOnce(null);
    render(
      <EditingVersion record={first} reload={() => Promise.resolve(second)}>
        {(item, onReload) => <ItemForm item={item} save={submit} onReload={onReload} />}
      </EditingVersion>,
    );
    await userEvent.clear(screen.getByLabelText("Name"));
    await userEvent.type(screen.getByLabelText("Name"), "My name");
    await save();
    expect(screen.getByRole("alert")).toHaveTextContent("changed by someone else");
    expect(screen.getByLabelText("Name")).toHaveValue("My name"); // can still be copied
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(screen.getByLabelText("Name")).toHaveValue("Their name");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await save();
    expect(submit).toHaveBeenLastCalledWith(
      { name: "Their name", code: "A1", row_version: 2 },
    );
  });

  it("keeps its old version after a refresh in the background", async () => {
    const submit = vi.fn().mockResolvedValue(null);
    const view = (record: Item) => (
      <EditingVersion record={record} reload={() => Promise.resolve(second)}>
        {(item, onReload) => <ItemForm item={item} save={submit} onReload={onReload} />}
      </EditingVersion>
    );
    const { rerender } = render(view(first));
    await userEvent.type(screen.getByLabelText("Name"), "!");
    act(() => rerender(view(second)));
    expect(screen.getByLabelText("Name")).toHaveValue("Old name!");
    await save();
    // Version 1 makes the API answer 409. Version 2 would overwrite silently.
    expect(submit).toHaveBeenCalledWith({ name: "Old name!", code: "A1", row_version: 1 });
  });
});

describe("errors in a list of lines", () => {
  function Lines({ save: send, onReload }: {
    save: () => Promise<unknown>; onReload?: () => Promise<void>;
  }) {
    const form = useForm({ defaultValues: { items: [{ quantity: "60" }, { quantity: "40" }] } });
    return (
      <Form form={form} submit="Save" onSubmit={send} onReload={onReload} outdated={["REVISION_CHANGED"]}>
        <TextField control={form.control} name="items.0.quantity" label="First" />
        <TextField control={form.control} name="items.1.quantity" label="Second" />
      </Form>
    );
  }

  it("mark the right line, and name it at the top", async () => {
    render(<Lines save={() => Promise.reject(error(409, "QUANTITY_EXCEEDS_BALANCE",
      { "items.1.quantity": ["Only 30 BAG can be ordered."] }))} />);
    await save();
    expect(screen.getByLabelText("Second")).toHaveAccessibleDescription("Only 30 BAG can be ordered.");
    expect(screen.getByLabelText("First")).toBeValid();
    expect(screen.getByRole("alert")).toHaveTextContent("Line 2, quantity: Only 30 BAG can be ordered.");
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
  });

  it("are still shown when the line has no such field on screen", async () => {
    render(<Lines save={() => Promise.reject(error(422, "VALIDATION_ERROR",
      { "items.0.requisition_item_id": ["Not found."] }))} />);
    await save();
    expect(screen.getByRole("alert")).toHaveTextContent("Line 1, requisition item: Not found.");
  });

  it("ask to reload first when the document was changed", async () => {
    const reload = vi.fn().mockResolvedValue(undefined);
    render(<Lines onReload={reload} save={() => Promise.reject(error(409, "REVISION_CHANGED"))} />);
    await save();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
