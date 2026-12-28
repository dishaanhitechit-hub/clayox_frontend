"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useController, useForm } from "react-hook-form";

import { TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import type { Role } from "@/modules/roles/api";
import {
  useCreateRole, useDeleteRole, useReloadRole, useRole, useSaveRole,
} from "@/modules/roles/hooks";
import { roleSchema } from "@/modules/roles/schemas";

import { PermissionPicker } from "./permission-picker";

export function NewRole() {
  return (
    <>
      <PageHeader title="Add role" />
      <Section><div className="p-4 sm:p-5"><RoleForm /></div></Section>
    </>
  );
}

export function RoleEditor({ roleId }: { roleId: string }) {
  const query = useRole(roleId);
  const reload = useReloadRole(roleId);
  const [deleting, setDeleting] = useState(false);
  const remove = useDeleteRole(roleId);
  const router = useRouter();
  const toast = useToast();

  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const role = query.data;
  return (
    <>
      <PageHeader title={role.name}
        description="A change counts at once for everyone who has this role."
        actions={<Button onClick={() => setDeleting(true)}>Delete</Button>} />
      <Section>
        <div className="p-4 sm:p-5">
          <EditingVersion record={role} reload={reload}>
            {(version, onReload) => <RoleForm role={version} onReload={onReload} />}
          </EditingVersion>
        </div>
      </Section>
      {deleting && (
        <ConfirmDialog title={`Delete the role ${role.name}?`} confirm="Delete" danger
          onClose={() => setDeleting(false)}
          onConfirm={async () => {
            await remove.mutateAsync();
            toast.done("Role deleted.");
            router.replace("/roles");
          }}>
          This cannot be undone. A role that people still have cannot be deleted.
        </ConfirmDialog>
      )}
    </>
  );
}

function RoleForm({ role, onReload }: { role?: Role; onReload?: () => Promise<void> }) {
  const create = useCreateRole();
  const save = useSaveRole();
  const router = useRouter();
  const toast = useToast();
  const base = useRef(role); // moves on with every step that was saved
  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: role?.name ?? "", description: role?.description ?? "",
      permissions: role?.permissions ?? [],
    },
  });
  const { field, fieldState } = useController({ control: form.control, name: "permissions" });

  return (
    <Form form={form} submit={role ? "Save" : "Add role"} onCancel={() => router.push("/roles")}
      onReload={onReload} codes={{ NAME_IN_USE: "name" }}
      onSubmit={async (values) => {
        if (base.current) {
          await save.mutateAsync({
            base: base.current, change: values, onSaved: (saved) => { base.current = saved; },
          });
          toast.done("Role saved.");
        } else {
          await create.mutateAsync(values);
          toast.done(`${values.name} was added.`);
        }
        router.push("/roles");
      }}>
      <TextField control={form.control} name="name" label="Name" placeholder="Site Engineer" />
      <TextField control={form.control} name="description" label="Description" optional />
      <PermissionPicker value={field.value} onChange={field.onChange}
        error={fieldState.error?.message} />
    </Form>
  );
}
