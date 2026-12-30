"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { stateName } from "@/lib/gst-states";
import { useSuppliers } from "@/modules/suppliers/hooks";

import { CreateSupplierDialog } from "./supplier-form";

export function SupplierList() {
  const { company, access } = useCompany();
  const router = useRouter();
  const params = useListParams();
  const query = useSuppliers(params.query);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Suppliers" description={`Who ${company.name} buys from.`}
        actions={access.can("suppliers.create") && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAdding(true)}>Add supplier</Button>
        )} />
      <DataTable query={query} params={params} searchLabel="Search suppliers"
        caption="Suppliers" rowKey={(row) => row.id}
        empty={<EmptyState title="No suppliers yet">
          Purchase orders are made out to a supplier.
        </EmptyState>}
        columns={[
          {
            header: "Supplier", cell: (row) => (
              <>
                <Link href={`/suppliers/${row.id}`} className="font-semibold break-words text-brand hover:underline">
                  {row.name}
                </Link>
                <span className="block text-sm text-muted">{row.code}</span>
              </>
            ),
          },
          { header: "GSTIN", wide: true, cell: (row) => row.gstin ?? "—" },
          { header: "GST state", wide: true, cell: (row) => stateName(row.state_code) },
          { header: "Contact", wide: true, cell: (row) => row.contact_person ?? row.phone ?? "—" },
          { header: "Status", align: "right", cell: (row) => <StatusBadge active={row.is_active} /> },
        ]} />
      {adding && (
        <CreateSupplierDialog onClose={() => setAdding(false)}
          onCreated={(supplier) => router.push(`/suppliers/${supplier.id}`)} />
      )}
    </>
  );
}
