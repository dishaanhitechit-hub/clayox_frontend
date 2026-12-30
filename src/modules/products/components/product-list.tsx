"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { SetActiveDialog } from "@/components/set-active-dialog";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Details, PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { plain } from "@/lib/decimal";
import type { Product } from "@/modules/products/api";
import { useProducts, useSetProductActive } from "@/modules/products/hooks";

import { CreateProductDialog, EditProductDialog } from "./product-form";
import { ProductTabs } from "./product-tabs";

type Asking = { what: "add" } | { what: "view" | "edit" | "active"; product: Product } | null;

export function ProductList() {
  const { company, access } = useCompany();
  const params = useListParams();
  const query = useProducts(params.query);
  const setActive = useSetProductActive();
  const [asking, setAsking] = useState<Asking>(null);
  const close = () => setAsking(null);
  const mayEdit = access.can("products.edit");

  return (
    <>
      <PageHeader title="Products" description={`What ${company.name} buys.`}
        actions={access.can("products.create") && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAsking({ what: "add" })}>Add product</Button>
        )} />
      <ProductTabs />
      <DataTable query={query} params={params} searchLabel="Search name or code"
        caption="Products" rowKey={(row) => row.id}
        empty={<EmptyState title="No products yet">
          {access.can("products.create")
            ? "Add a category and a unit first, then the products." : "An admin adds them."}
        </EmptyState>}
        columns={[
          {
            header: "Product", cell: (row) => (
              <>
                <button type="button" onClick={() => setAsking({ what: "view", product: row })}
                  className="text-left font-semibold break-words text-brand hover:underline">
                  {row.name}
                </button>
                <span className="block text-sm text-muted">{row.code}</span>
              </>
            ),
          },
          { header: "Category", wide: true, cell: (row) => row.category_name },
          { header: "Unit", wide: true, cell: (row) => row.unit_code },
          {
            header: "GST", wide: true, align: "right",
            cell: (row) => <span className="tabular-nums">{plain(row.gst_rate)}%</span>,
          },
          { header: "Status", align: "right", cell: (row) => <StatusBadge active={row.is_active} /> },
        ]} />
      {asking?.what === "add" && <CreateProductDialog onClose={close} />}
      {asking?.what === "edit" && <EditProductDialog product={asking.product} onClose={close} />}
      {asking?.what === "view" && (
        <Dialog wide title={asking.product.name} onClose={close}>
          <div className="-mx-4 sm:-mx-5">
            <Details items={[
              ["Code", asking.product.code], ["Category", asking.product.category_name],
              ["Unit", asking.product.unit_code], ["GST", `${plain(asking.product.gst_rate)}%`],
              ["HSN or SAC code", asking.product.hsn_code],
              ["Status", asking.product.is_active ? "Active" : "Inactive"],
              ["Description", asking.product.description],
              ["Specifications", asking.product.specifications],
            ]} />
          </div>
          {mayEdit && (
            <div className="flex flex-wrap justify-end gap-2">
              <Button onClick={() => setAsking({ what: "active", product: asking.product })}>
                {asking.product.is_active ? "Deactivate" : "Activate"}
              </Button>
              <Button look="primary"
                onClick={() => setAsking({ what: "edit", product: asking.product })}>Edit</Button>
            </div>
          )}
        </Dialog>
      )}
      {asking?.what === "active" && (
        <SetActiveDialog name={asking.product.name} active={asking.product.is_active} onClose={close}
          onConfirm={(active) => setActive.mutateAsync({ productId: asking.product.id, active })} />
      )}
    </>
  );
}
