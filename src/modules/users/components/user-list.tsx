"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { DepartmentName } from "@/modules/departments/components/department-name";
import type { User, UserCreated } from "@/modules/users/api";
import { useUsers } from "@/modules/users/hooks";

import { CreateUserDialog } from "./user-form";
import { PasswordLinkDialog } from "./password-link-dialog";

export function UserList() {
  const { company, access } = useCompany();
  const params = useListParams();
  const query = useUsers(params.query);
  const [adding, setAdding] = useState(false);
  const [created, setCreated] = useState<UserCreated | null>(null);

  const add = access.can("users.create") && (
    <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
      onClick={() => setAdding(true)}>Add user</Button>
  );
  return (
    <>
      <PageHeader title="Users" description={`People who can work in ${company.name}.`} actions={add} />
      <DataTable query={query} params={params} searchLabel="Search name or email" caption="Users"
        rowKey={(user) => user.id}
        empty={<EmptyState title="No users yet">Add the first person to this company.</EmptyState>}
        columns={[
          { header: "Name", cell: (user) => <NameCell user={user} /> },
          { header: "Job title", wide: true, cell: (user) => user.job_title ?? "—" },
          { header: "Department", wide: true, cell: (user) => <DepartmentName id={user.department_id} /> },
          { header: "Status", align: "right", cell: (user) => <UserStatus user={user} /> },
        ]} />
      {adding && (
        <CreateUserDialog onClose={() => setAdding(false)}
          onCreated={(result) => { setAdding(false); setCreated(result); }} />
      )}
      {created && (
        <PasswordLinkDialog name={created.user.full_name} link={created.password_link}
          onClose={() => setCreated(null)} />
      )}
    </>
  );
}

function NameCell({ user }: { user: User }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <Link href={`/users/${user.id}`} className="font-semibold text-brand hover:underline">
          {user.full_name}
        </Link>
        {user.is_company_admin && <Badge tone="brand">Company Admin</Badge>}
      </span>
      <span className="block text-sm break-all text-muted">{user.email}</span>
    </>
  );
}

export function UserStatus({ user }: { user: User }) {
  return user.is_locked ? <Badge tone="danger">Locked</Badge> : <StatusBadge active={user.is_active} />;
}
