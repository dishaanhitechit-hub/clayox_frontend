"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { CheckboxField, ComboboxField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import type { Department } from "@/modules/departments/api";
import {
  useCreateDepartment, useReloadDepartment, useUpdateDepartment,
} from "@/modules/departments/hooks";
import { departmentSchema } from "@/modules/departments/schemas";
import { userOptions } from "@/modules/users/api";

export function CreateDepartmentDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Add department" onClose={onClose}>
      <DepartmentForm onClose={onClose} />
    </Dialog>
  );
}

export function EditDepartmentDialog({ department, onClose }: {
  department: Department; onClose: () => void;
}) {
  const reload = useReloadDepartment(department.id);
  return (
    <Dialog title="Edit department" onClose={onClose}>
      <EditingVersion record={department} reload={reload}>
        {(version, onReload) => (
          <DepartmentForm department={version} onReload={onReload} onClose={onClose} />
        )}
      </EditingVersion>
    </Dialog>
  );
}

function DepartmentForm({ department, onReload, onClose }: {
  department?: Department; onReload?: () => Promise<void>; onClose: () => void;
}) {
  const { company, access } = useCompany();
  const toast = useToast();
  const create = useCreateDepartment();
  const update = useUpdateDepartment(department?.id ?? "");
  const form = useForm({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: department?.name ?? "",
      head_user_id: department?.head_user_id ?? null,
      is_active: department?.is_active ?? true,
    },
  });
  const seesUsers = access.can("users.view");

  return (
    <Form form={form} submit={department ? "Save" : "Add department"} onCancel={onClose}
      onReload={onReload} codes={{ NAME_IN_USE: "name" }}
      onSubmit={async ({ name, head_user_id, is_active }) => {
        if (department) {
          await update.mutateAsync({
            name, head_user_id, is_active, row_version: department.row_version,
          });
        } else {
          await create.mutateAsync({ name, head_user_id });
        }
        toast.done(department ? "Department saved." : `${name} was added.`);
        onClose();
      }}>
      <TextField control={form.control} name="name" label="Name" autoFocus />
      {seesUsers ? (
        <ComboboxField control={form.control} name="head_user_id" label="Department head" optional
          source={[company.id, "users"]} load={(q) => userOptions(company.id, q)}
          selected={department?.head_user_id
            ? { value: department.head_user_id, label: department.head_name ?? "" } : null} />
      ) : (
        <p className="text-sm text-muted">
          Department head: {department?.head_name ?? "none"}. To choose one, you also need the
          right to see users.
        </p>
      )}
      {department && (
        <CheckboxField control={form.control} name="is_active" label="Active"
          hint="An inactive department stays on old records but cannot be chosen for new ones." />
      )}
    </Form>
  );
}
