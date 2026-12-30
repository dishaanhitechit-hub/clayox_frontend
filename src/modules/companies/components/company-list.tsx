"use client";

import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useListParams } from "@/hooks/use-list-params";
import { useCompanies } from "@/modules/companies/hooks";
import { formatDateTime } from "@/utils/format";

import { CreateCompanyDialog } from "./company-form";

export function CompanyList() {
  const params = useListParams();
  const query = useCompanies(params.query);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Companies"
        actions={
          <Button look="primary"
            onClick={() => setAdding(true)}>Add company</Button>
        } />
      <DataTable query={query} params={params} searchLabel="Search name or code"
        caption="Companies" rowKey={(row) => row.id}
        empty={<EmptyState title="No companies yet">Add a company, then its first admin.</EmptyState>}
        columns={[
          {
            header: "Company", cell: (row) => (
              <>
                <Link href={`/companies/${row.id}`} className="font-medium hover:underline">
                  {row.name}
                </Link>
                <span className="block text-sm text-muted">{row.code}</span>
              </>
            ),
          },
          { header: "GSTIN", wide: true, cell: (row) => row.gstin ?? "—" },
          { header: "Added", wide: true, cell: (row) => formatDateTime(row.created_at) },
          { header: "Status", align: "right", cell: (row) => <StatusBadge active={row.is_active} /> },
        ]} />
      {adding && <CreateCompanyDialog onClose={() => setAdding(false)} />}
    </>
  );
}
