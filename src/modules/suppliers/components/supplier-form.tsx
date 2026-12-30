"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { stateOptions } from "@/lib/gst-states";
import type { Supplier } from "@/modules/suppliers/api";
import {
  useCreateSupplier, useReloadSupplier, useUpdateSupplier,
} from "@/modules/suppliers/hooks";
import { supplierSchema } from "@/modules/suppliers/schemas";

const STATES = stateOptions("From the GSTIN");

export function CreateSupplierDialog({ onClose, onCreated }: {
  onClose: () => void; onCreated: (supplier: Supplier) => void;
}) {
  return (
    <Dialog wide title="Add supplier" onClose={onClose}>
      <SupplierForm onCancel={onClose} onSaved={onCreated} />
    </Dialog>
  );
}

export function EditSupplierDialog({ supplier, onClose }: {
  supplier: Supplier; onClose: () => void;
}) {
  const reload = useReloadSupplier(supplier.id);
  return (
    <Dialog wide title={`Edit ${supplier.code}`} onClose={onClose}>
      <EditingVersion record={supplier} reload={reload}>
        {(version, onReload) => (
          <SupplierForm supplier={version} onReload={onReload} onCancel={onClose} onSaved={onClose} />
        )}
      </EditingVersion>
    </Dialog>
  );
}

function SupplierForm({ supplier, onReload, onCancel, onSaved }: {
  supplier?: Supplier; onReload?: () => Promise<void>; onCancel: () => void;
  onSaved: (supplier: Supplier) => void;
}) {
  const toast = useToast();
  const create = useCreateSupplier();
  const update = useUpdateSupplier(supplier?.id ?? "");
  const form = useForm({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      code: supplier?.code ?? "", name: supplier?.name ?? "", gstin: supplier?.gstin ?? "",
      pan: supplier?.pan ?? "", state_code: supplier?.state_code ?? "",
      address: supplier?.address ?? "", contact_person: supplier?.contact_person ?? "",
      email: supplier?.email ?? "", phone: supplier?.phone ?? "",
      payment_terms: supplier?.payment_terms ?? "",
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={supplier ? "Save" : "Add supplier"} onCancel={onCancel}
      onReload={onReload} codes={{ CODE_IN_USE: "code", GSTIN_IN_USE: "gstin" }}
      onSubmit={async ({ code, ...values }) => {
        const saved = supplier
          ? await update.mutateAsync({ ...values, row_version: supplier.row_version })
          : await create.mutateAsync({ code, ...values });
        toast.done(supplier ? "Supplier saved." : `${values.name} was added.`);
        onSaved(saved);
      }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {!supplier && (
          <TextField control={control} name="code" label="Code" autoFocus
            hint="Cannot be changed later." />
        )}
        <TextField control={control} name="name" label="Name" autoFocus={Boolean(supplier)} />
        <TextField control={control} name="gstin" label="GSTIN" optional
          hint="PAN and state are taken from it." />
        <TextField control={control} name="pan" label="PAN" optional />
        <SelectField control={control} name="state_code" label="GST state" options={STATES}
          hint="Needed for orders. Choose it if there is no GSTIN." />
        <TextField control={control} name="payment_terms" label="Payment terms" optional
          placeholder="30 days" />
        <TextField control={control} name="contact_person" label="Contact person" optional />
        <TextField control={control} name="phone" label="Phone" optional inputMode="tel" />
        <TextField control={control} name="email" label="Email" type="email" optional />
      </div>
      <TextAreaField control={control} name="address" label="Address" optional />
    </Form>
  );
}
