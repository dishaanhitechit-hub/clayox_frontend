"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { DataTable } from "@/components/data-table";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useListParams } from "@/hooks/use-list-params";
import { useRoles } from "@/modules/roles/hooks";
import { plural } from "@/utils/format";

export function RoleList() {
  const params = useListParams();
  const query = useRoles(params.query);
  return (
    <>
      <PageHeader title="Roles"
        description="A role is a set of permissions. Give it to people on their user page."
        actions={
          <ButtonLink href="/roles/new" look="primary" icon={<Plus className="size-4" aria-hidden />}>
            Add role
          </ButtonLink>
        } />
      <DataTable query={query} params={params} searchLabel="Search roles" withStatus={false}
        caption="Roles" rowKey={(row) => row.id}
        empty={<EmptyState title="No roles yet">
          For example, a Site Engineer role for the people who raise requisitions.
        </EmptyState>}
        columns={[
          {
            header: "Role", cell: (row) => (
              <>
                <Link href={`/roles/${row.id}`} className="font-semibold text-brand hover:underline">
                  {row.name}
                </Link>
                {row.description && (
                  <span className="block text-sm text-muted">{row.description}</span>
                )}
              </>
            ),
          },
          {
            header: "Allows", align: "right",
            cell: (row) => plural(row.permissions.length, "permission"),
          },
        ]} />
    </>
  );
}
