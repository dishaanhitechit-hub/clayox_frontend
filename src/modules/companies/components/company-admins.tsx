"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Table } from "@/components/data-table";
import { TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import type { Company } from "@/modules/companies/api";
import { useAddAdmin, useAdmins, useRemoveAdmin } from "@/modules/companies/hooks";
import { adminSchema } from "@/modules/companies/schemas";
import { createPasswordLink, type User, type UserCreated } from "@/modules/users/api";
import { PasswordLinkDialog } from "@/modules/users/components/password-link-dialog";
import { UserStatus } from "@/modules/users/components/user-list";

export function CompanyAdmins({ company }: { company: Company }) {
  const query = useAdmins(company.id);
  const remove = useRemoveAdmin(company.id);
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<User | null>(null);
  const [relinking, setRelinking] = useState<User | null>(null);
  const [created, setCreated] = useState<UserCreated | null>(null);
  const admins = query.data;

  return (
    <Section title="Company Admins" description="They manage the company's users, roles and settings."
      actions={<Button onClick={() => setAdding(true)}>Add admin</Button>}>
      {!admins && query.isPending && <Loading />}
      {!admins && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {admins?.length === 0 && (
        <EmptyState title="No admin yet">Without an admin, nobody can add this company’s users.</EmptyState>
      )}
      {admins && admins.length > 0 && (
        <Table caption="Company Admins" rows={admins} rowKey={(user) => user.id} columns={[
          {
            header: "Name", cell: (user) => (
              <>
                <span className="font-semibold">{user.full_name}</span>
                <span className="block text-sm break-all text-muted">{user.email}</span>
              </>
            ),
          },
          { header: "Status", wide: true, cell: (user) => <UserStatus user={user} /> },
          {
            header: "Action", align: "right", cell: (user) => (
              <span className="flex flex-wrap justify-end">
                {user.is_active && !user.is_locked && (
                  <Button look="quiet" onClick={() => setRelinking(user)}
                    aria-label={`New password link for ${user.full_name}`}>Password link</Button>
                )}
                <Button look="quiet" onClick={() => setRemoving(user)}
                  aria-label={`Remove ${user.full_name} as admin`}>Remove</Button>
              </span>
            ),
          },
        ]} />
      )}
      {adding && (
        <AddAdminDialog company={company} onClose={() => setAdding(false)}
          onAdded={(result) => { setAdding(false); setCreated(result); }} />
      )}
      {relinking && (
        <ConfirmDialog title="Create a new password link?" confirm="Create link"
          onClose={() => setRelinking(null)}
          onConfirm={async () => setCreated({
            user: relinking, password_link: await createPasswordLink(company.id, relinking.id),
          })}>
          {relinking.full_name} can use it to choose a new password. The current password keeps
          working until then.
        </ConfirmDialog>
      )}
      {removing && (
        <ConfirmDialog title={`Remove ${removing.full_name} as admin?`} confirm="Remove" danger
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await remove.mutateAsync(removing.id);
            toast.done("Admin removed.");
          }}>
          They stay in the company as a normal user, with the roles they have.
        </ConfirmDialog>
      )}
      {created && (
        <PasswordLinkDialog name={created.user.full_name} link={created.password_link}
          onClose={() => setCreated(null)} />
      )}
    </Section>
  );
}

function AddAdminDialog({ company, onClose, onAdded }: {
  company: Company; onClose: () => void; onAdded: (result: UserCreated) => void;
}) {
  const add = useAddAdmin(company.id);
  const form = useForm({
    resolver: zodResolver(adminSchema),
    defaultValues: { email: "", full_name: "", phone: "" },
  });
  return (
    <Dialog title="Add Company Admin" description={`For ${company.name}`} onClose={onClose}>
      <Form form={form} submit="Add admin" onCancel={onClose} codes={{ USER_NOT_ACTIVE: "email" }}
        onSubmit={async (values) => onAdded(await add.mutateAsync(values))}>
        <TextField control={form.control} name="email" label="Email" autoFocus type="email" />
        <TextField control={form.control} name="full_name" label="Full name"
          hint="Needed only if this email has no Clayox account yet." />
        <TextField control={form.control} name="phone" label="Phone" inputMode="tel" optional />
      </Form>
    </Dialog>
  );
}
