"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { Control } from "react-hook-form";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { ComboboxField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { departmentOptions } from "@/modules/departments/api";
import { useDepartment } from "@/modules/departments/hooks";
import { userOption, userOptions, type User, type UserCreated } from "@/modules/users/api";
import { useCreateUser, useReloadUser, useUpdateUser, useUser } from "@/modules/users/hooks";
import { newUserSchema, userSchema } from "@/modules/users/schemas";

type Values = z.input<typeof userSchema>;

/** Phone, job title, department and manager: the same when adding and editing. */
function PlaceFields({ control, user }: { control: Control<Values, unknown, unknown>; user?: User }) {
  const { company, access } = useCompany();
  const department = useDepartment(user?.department_id ?? null).data;
  const manager = useUser(user?.reports_to_user_id ?? null).data;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="phone" label="Phone" optional inputMode="tel" />
        <TextField control={control} name="job_title" label="Job title" optional />
      </div>
      <ComboboxField control={control} name="department_id" label="Department" optional
        source={[company.id, "departments"]} load={(q) => departmentOptions(company.id, q)}
        selected={department && { value: department.id, label: department.name }} />
      {access.can("users.view") && (
        <ComboboxField control={control} name="reports_to_user_id" label="Reports to" optional
          source={[company.id, "users"]} load={(q) => userOptions(company.id, q)}
          selected={manager && userOption(manager)} />
      )}
    </>
  );
}

export function CreateUserDialog({ onClose, onCreated }: {
  onClose: () => void; onCreated: (result: UserCreated) => void;
}) {
  const create = useCreateUser();
  const form = useForm({
    resolver: zodResolver(newUserSchema),
    defaultValues: {
      email: "", full_name: "", phone: "", job_title: "",
      department_id: null, reports_to_user_id: null,
    },
  });
  return (
    <Dialog title="Add user" onClose={onClose}
      description="You get a link to send them, with which they choose their own password.">
      <Form form={form} submit="Add user" onCancel={onClose}
        codes={{ EMAIL_IN_USE: "email", ALREADY_MEMBER: "email" }}
        onSubmit={async (values) => onCreated(await create.mutateAsync(values))}>
        <TextField control={form.control} name="full_name" label="Full name" autoFocus />
        <TextField control={form.control} name="email" label="Email" type="email" />
        <PlaceFields control={form.control as unknown as Control<Values, unknown, unknown>} />
      </Form>
    </Dialog>
  );
}

export function EditUserDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const reload = useReloadUser(user.id);
  return (
    <Dialog title="Edit user" onClose={onClose}>
      <EditingVersion record={user} reload={reload}>
        {(version, onReload) => <EditUser user={version} onReload={onReload} onClose={onClose} />}
      </EditingVersion>
    </Dialog>
  );
}

function EditUser({ user, onReload, onClose }: {
  user: User; onReload: () => Promise<void>; onClose: () => void;
}) {
  const update = useUpdateUser(user.id);
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      full_name: user.full_name, phone: user.phone ?? "", job_title: user.job_title ?? "",
      department_id: user.department_id, reports_to_user_id: user.reports_to_user_id,
    },
  });
  return (
    <Form form={form} submit="Save" onCancel={onClose} onReload={onReload}
      onSubmit={async (values) => {
        await update.mutateAsync({ ...values, row_version: user.row_version });
        toast.done("User saved.");
        onClose();
      }}>
      <TextField control={form.control} name="full_name" label="Full name" autoFocus />
      <PlaceFields control={form.control as unknown as Control<Values, unknown, unknown>} user={user} />
    </Form>
  );
}
