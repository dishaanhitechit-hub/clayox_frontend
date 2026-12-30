"use client";

import Link from "next/link";

import { Table } from "@/components/data-table";
import { ProjectFilter, idOrEmpty } from "@/components/filters";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { useListParams } from "@/hooks/use-list-params";
import { DocumentStatus } from "@/modules/documents/components/document-status";
import { getOverview, type StatusTotal } from "@/modules/procurement/api";
import { formatAmount } from "@/utils/format";

const FILTERS = ["project"] as const;

export function ProcurementOverview() {
  const { company, access } = useCompany();
  const params = useListParams(FILTERS);
  const project = idOrEmpty(params.extra.project);
  const query = useCompanyQuery("procurement", ["overview", project],
    (id) => getOverview(id, project), { list: true });
  const { data } = query;
  const link = (page: string, filters: Record<string, string>) =>
    `${page}?${new URLSearchParams({ ...filters, ...(project && { project }) })}`;
  const seesRequisitions = access.canAnywhere("requisitions.view");
  const seesOrders = access.canAnywhere("purchase_orders.view");
  return (
    <>
      <PageHeader title="Procurement" description={`Requisitions and purchase orders of ${company.name}.`}
        actions={<ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />} />
      {!data && query.isPending && <Loading />}
      {!data && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {data && (
        <div aria-busy={query.isPlaceholderData}>
          <div className="mb-5 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            {seesRequisitions && (
              <Figure label="Requisitions still to order" total={data.requisitions_to_order}
                href={link("/requisitions", { convertible: "yes" })} />
            )}
            {seesOrders && (
              <Figure label="Approved orders to issue" total={data.orders_to_issue}
                href={link("/purchase-orders", { state: "APPROVED" })} />
            )}
          </div>
          <div className="grid items-start gap-x-5 lg:grid-cols-2">
            {seesRequisitions && (
              <Totals title="Requisitions" rows={data.requisitions} currency={data.currency}
                href={(state) => link("/requisitions", { state })} />
            )}
            {seesOrders && (
              <Totals title="Purchase orders" rows={data.purchase_orders} currency={data.currency}
                href={(state) => link("/purchase-orders", { state })} />
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Figure({ label, total, href }: { label: string; total: number; href: string }) {
  return (
    <Link href={href} className="bg-surface px-4 py-4 hover:bg-canvas sm:px-5">
      <span className="block text-sm text-muted">{label}</span>
      <span className="text-2xl font-bold tabular-nums">{total}</span>
    </Link>
  );
}

function Totals({ title, rows, currency, href }: {
  title: string; rows: StatusTotal[]; currency: string; href: (status: string) => string;
}) {
  return (
    <Section title={title}>
      {rows.length === 0 ? <EmptyState title="Nothing yet" /> : (
        <Table caption={title} rows={rows} rowKey={(row) => row.status} columns={[
          {
            header: "Status",
            cell: (row) => <Link href={href(row.status)}><DocumentStatus status={row.status} /></Link>,
          },
          {
            header: "Number", align: "right",
            cell: (row) => <span className="tabular-nums">{row.count}</span>,
          },
          {
            header: "Amount", align: "right",
            cell: (row) => <span className="tabular-nums">{formatAmount(row.amount, currency)}</span>,
          },
        ]} />
      )}
    </Section>
  );
}
