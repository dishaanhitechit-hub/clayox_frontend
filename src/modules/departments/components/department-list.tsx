"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import type { Department } from "@/modules/departments/api";
import { useDepartments } from "@/modules/departments/hooks";

import { CreateDepartmentDialog, EditDepartmentDialog } from "./department-form";

export function DepartmentList() {
  const { company, access } = useCompany();
  const params = useListParams();
  const query = useDepartments(params.query);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  return (
    <>
      <PageHeader title="Departments" description={`How ${company.name} is organised.`}
        actions={access.can("departments.create") && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAdding(true)}>Add department</Button>
        )} />
      <DataTable query={query} params={params} searchLabel="Search departments"
        caption="Departments" rowKey={(row) => row.id}
        empty={<EmptyState title="No departments yet">
          Add departments such as Purchase or Accounts, then place people in them.
        </EmptyState>}
        columns={[
          {
            header: "Name", cell: (row) => (
              <>
                <span className="font-semibold">{row.name}</span>
                {row.head_name && (
                  <span className="block text-sm text-muted md:hidden">Head: {row.head_name}</span>
                )}
              </>
            ),
          },
          { header: "Head", wide: true, cell: (row) => row.head_name ?? "—" },
          { header: "Status", cell: (row) => <StatusBadge active={row.is_active} /> },
          ...(access.can("departments.edit") ? [{
            header: "Action", align: "right" as const, cell: (row: Department) => (
              <Button look="quiet" aria-label={`Edit ${row.name}`}
                onClick={() => setEditing(row)}>Edit</Button>
            ),
          }] : []),
        ]} />
      {adding && <CreateDepartmentDialog onClose={() => setAdding(false)} />}
      {editing && <EditDepartmentDialog department={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
