"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { useProjects } from "@/modules/projects/hooks";
import { formatDay } from "@/utils/format";

import { CreateProjectDialog } from "./project-form";

export function ProjectList() {
  const { company, access } = useCompany();
  const params = useListParams();
  const query = useProjects(params.query);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader title="Projects" description={company.name}
        actions={access.isSuperAdmin && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAdding(true)}>Add project</Button>
        )} />
      <DataTable query={query} params={params} searchLabel="Search name or code"
        caption="Projects" rowKey={(row) => row.id}
        // Only admins ever get inactive projects from the API.
        withStatus={access.isAdmin}
        empty={<EmptyState title="No projects yet">
          {access.isSuperAdmin ? "Add the first project of this company."
            : access.isAdmin ? "A Super Admin adds projects. You can then add their members."
              : "You see a project here once you are made a member of it."}
        </EmptyState>}
        columns={[
          {
            header: "Project", cell: (row) => (
              <>
                <Link href={`/projects/${row.id}`} className="font-semibold text-brand hover:underline">
                  {row.name}
                </Link>
                <span className="block text-sm text-muted">{row.code}</span>
              </>
            ),
          },
          { header: "Location", wide: true, cell: (row) => row.location ?? "—" },
          { header: "Starts", wide: true, cell: (row) => formatDay(row.start_date) },
          { header: "Ends", wide: true, cell: (row) => formatDay(row.end_date) },
          { header: "Status", align: "right", cell: (row) => <StatusBadge active={row.is_active} /> },
        ]} />
      {adding && <CreateProjectDialog onClose={() => setAdding(false)} />}
    </>
  );
}
