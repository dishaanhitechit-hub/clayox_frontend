"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/contexts/auth-context";
import { useCompany } from "@/contexts/company-context";
import { DepartmentName } from "@/modules/departments/components/department-name";
import type { PasswordLink, User } from "@/modules/users/api";
import {
  useCreatePasswordLink, useSetUserActive, useSetUserLocked, useUser,
} from "@/modules/users/hooks";
import { formatDateTime } from "@/utils/format";

import { PasswordLinkDialog } from "./password-link-dialog";
import { UserRoles } from "./user-roles";
import { EditUserDialog } from "./user-form";
import { UserStatus } from "./user-list";

export function UserDetail({ userId }: { userId: string }) {
  const query = useUser(userId);
  if (query.data) return <Loaded user={query.data} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  return <Loading />;
}

type Asking = "edit" | "link" | "active" | "lock" | null;

function Loaded({ user }: { user: User }) {
  const me = useMe();
  const { company, access } = useCompany();
  const toast = useToast();
  const [asking, setAsking] = useState<Asking>(null);
  const [link, setLink] = useState<PasswordLink | null>(null);
  const manager = useUser(user.reports_to_user_id).data;
  const setActive = useSetUserActive(user.id);
  const setLocked = useSetUserLocked(user.id);
  const createLink = useCreatePasswordLink(user.id);
  const close = () => setAsking(null);

  // Buttons the API would always refuse are left out. The API still decides.
  const isMe = user.id === me.id;
  const mayChangeAccess = !isMe && (!user.is_company_admin || access.isSuperAdmin);

  return (
    <>
      <PageHeader title={user.full_name} description={user.email}
        badge={<>
          <UserStatus user={user} />
          {user.is_company_admin && <Badge tone="brand">Company Admin</Badge>}
        </>}
        actions={<>
          {access.can("users.edit") && <Button onClick={() => setAsking("edit")}>Edit</Button>}
          {access.isAdmin && mayChangeAccess && user.is_active && !user.is_locked && (
            <Button onClick={() => setAsking("link")}>New password link</Button>
          )}
          {access.can("users.edit") && mayChangeAccess && (
            <Button onClick={() => setAsking("active")}>
              {user.is_active ? "Deactivate" : "Activate"}
            </Button>
          )}
          {access.isSuperAdmin && !isMe && (
            <Button onClick={() => setAsking("lock")}>
              {user.is_locked ? "Unlock account" : "Lock account"}
            </Button>
          )}
        </>} />

      <Section>
        <Details items={[
          ["Phone", user.phone],
          ["Job title", user.job_title],
          ["Department", <DepartmentName key="department" id={user.department_id} />],
          ["Reports to", manager?.full_name ?? (user.reports_to_user_id && "…")],
          ["Added", formatDateTime(user.created_at)],
        ]} />
      </Section>

      {access.isAdmin && <UserRoles user={user} />}

      {asking === "edit" && <EditUserDialog user={user} onClose={close} />}
      {asking === "link" && (
        <ConfirmDialog title="Create a new password link?" confirm="Create link" onClose={close}
          onConfirm={async () => setLink(await createLink.mutateAsync())}>
          {user.full_name} can use it to choose a new password. The current password keeps
          working until then.
        </ConfirmDialog>
      )}
      {asking === "active" && (
        <ConfirmDialog onClose={close} danger={user.is_active}
          title={user.is_active ? `Deactivate ${user.full_name}?` : `Activate ${user.full_name}?`}
          confirm={user.is_active ? "Deactivate" : "Activate"}
          onConfirm={async () => {
            await setActive.mutateAsync(!user.is_active);
            toast.done(user.is_active ? "User deactivated." : "User activated.");
          }}>
          {user.is_active
            ? `They lose access to ${company.name} at once. Other companies are not affected, and nothing is deleted.`
            : `They get back their access to ${company.name}.`}
        </ConfirmDialog>
      )}
      {asking === "lock" && (
        <ConfirmDialog onClose={close} danger={!user.is_locked}
          title={user.is_locked ? `Unlock ${user.full_name}?` : `Lock ${user.full_name}?`}
          confirm={user.is_locked ? "Unlock account" : "Lock account"}
          onConfirm={async () => {
            await setLocked.mutateAsync(!user.is_locked);
            toast.done(user.is_locked ? "Account unlocked." : "Account locked.");
          }}>
          {user.is_locked
            ? "They can sign in again, in every company they belong to."
            : "They are signed out everywhere and cannot sign in to any company until you unlock the account."}
        </ConfirmDialog>
      )}
      {link && <PasswordLinkDialog name={user.full_name} link={link} onClose={() => setLink(null)} />}
    </>
  );
}
