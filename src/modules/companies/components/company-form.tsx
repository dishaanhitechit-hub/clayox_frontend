"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, type Control } from "react-hook-form";
import type { z } from "zod";

import { TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import type { Company } from "@/modules/companies/api";
import { useCreateCompany, useReloadCompany, useUpdateCompany } from "@/modules/companies/hooks";
import { companySchema, newCompanySchema } from "@/modules/companies/schemas";

type FieldsControl = Control<z.input<typeof companySchema>, unknown, unknown>;

function CompanyFields({ control }: { control: FieldsControl }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="gstin" label="GSTIN" optional maxLength={15} />
        <TextField control={control} name="pan" label="PAN" optional maxLength={10} />
        <TextField control={control} name="email" label="Email" type="email" optional />
        <TextField control={control} name="phone" label="Phone" inputMode="tel" optional />
      </div>
      <TextAreaField control={control} name="address" label="Address" optional />
    </>
  );
}

export function CreateCompanyDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateCompany();
  const router = useRouter();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(newCompanySchema),
    defaultValues: { code: "", name: "", gstin: "", pan: "", email: "", phone: "", address: "" },
  });
  return (
    <Dialog title="Add company" onClose={onClose}>
      <Form form={form} submit="Add company" onCancel={onClose} codes={{ CODE_IN_USE: "code" }}
        onSubmit={async (values) => {
          const company = await create.mutateAsync(values);
          toast.done(`${company.name} was added. Now add its admin.`);
          router.push(`/companies/${company.id}`);
        }}>
        <TextField control={form.control} name="name" label="Name" autoFocus />
        <TextField control={form.control} name="code" label="Code" maxLength={20}
          hint="Short, in capitals. It cannot change later." />
        <CompanyFields control={form.control as unknown as FieldsControl} />
      </Form>
    </Dialog>
  );
}

export function EditCompanyDialog({ company, onClose }: { company: Company; onClose: () => void }) {
  const reload = useReloadCompany(company.id);
  return (
    <Dialog title={`Edit ${company.code}`} onClose={onClose}>
      <EditingVersion record={company} reload={reload}>
        {(version, onReload) => <EditCompany company={version} onReload={onReload} onClose={onClose} />}
      </EditingVersion>
    </Dialog>
  );
}

function EditCompany({ company, onReload, onClose }: {
  company: Company; onReload: () => Promise<void>; onClose: () => void;
}) {
  const update = useUpdateCompany(company.id);
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company.name, gstin: company.gstin ?? "", pan: company.pan ?? "",
      email: company.email ?? "", phone: company.phone ?? "", address: company.address ?? "",
    },
  });
  return (
    <Form form={form} submit="Save" onCancel={onClose} onReload={onReload}
      onSubmit={async (values) => {
        await update.mutateAsync({ ...values, row_version: company.row_version });
        toast.done("Company saved.");
        onClose();
      }}>
      <TextField control={form.control} name="name" label="Name" autoFocus />
      <CompanyFields control={form.control as unknown as FieldsControl} />
    </Form>
  );
}
