"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { DataTable } from "@/components/data-table";
import { CheckFilter, ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { DocumentStatus } from "@/modules/documents/components/document-status";
import { ORDER_STATUSES, statusWords } from "@/modules/documents/wording";
import type { OrderFilter } from "@/modules/purchase-orders/api";
import { useOrders } from "@/modules/purchase-orders/hooks";
import { formatAmount, formatDay } from "@/utils/format";

const FILTERS = ["state", "project", "mine"] as const;

export function OrderList() {
  const { company, access } = useCompany();
  const params = useListParams(FILTERS);
  const { page, page_size, q } = params.query;
  const state = oneOf(ORDER_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const mine = params.extra.mine === "yes";
  const filter = useMemo<OrderFilter>(() => ({
    page, page_size, q, ...(state && { status: state }), ...(project && { project_id: project }),
    ...(mine && { mine }),
  }), [page, page_size, q, state, project, mine]);
  return (
    <>
      <PageHeader title="Purchase orders" description={`What ${company.name} orders from suppliers.`}
        actions={access.canAnywhere("purchase_orders.create") && (
          <ButtonLink href="/purchase-orders/new" look="primary"
            icon={<Plus className="size-4" aria-hidden />}>Add purchase order</ButtonLink>
        )} />
      <DataTable query={useOrders(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project || mine)} searchLabel="Search number or supplier"
        caption="Purchase orders" rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Status" all="All statuses" value={state}
            options={ORDER_STATUSES.map((value) => ({ value, label: statusWords(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
          <CheckFilter label="Created by me" checked={mine}
            onChange={(checked) => params.change({ mine: checked ? "yes" : "" })} />
        </>}
        empty={<EmptyState title="No purchase orders yet">
          They are made from approved requisitions.
        </EmptyState>}
        columns={[
          {
            header: "Purchase order", cell: ({ document, supplier }) => (
              <>
                <Link href={`/purchase-orders/${document.id}`} className="font-semibold break-words text-brand hover:underline">
                  {document.doc_number}
                </Link>
                <span className="block text-sm break-words text-muted">{supplier.name}</span>
              </>
            ),
          },
          { header: "Project", wide: true, cell: ({ document }) => document.project.name },
          { header: "Date", wide: true, cell: (row) => formatDay(row.order_date) },
          { header: "Delivery", wide: true, cell: (row) => formatDay(row.expected_delivery) },
          {
            header: "Amount", wide: true, align: "right", cell: ({ document }) => (
              <span className="tabular-nums">{formatAmount(document.amount, document.currency)}</span>
            ),
          },
          {
            header: "Status", align: "right",
            cell: ({ document }) => <DocumentStatus status={document.status} />,
          },
        ]} />
    </>
  );
}
