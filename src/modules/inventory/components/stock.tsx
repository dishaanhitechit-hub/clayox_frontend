"use client";

import Link from "next/link";
import { useMemo } from "react";

import { DataTable, type Column } from "@/components/data-table";
import { CheckFilter, ProjectFilter, idOrEmpty } from "@/components/filters";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { Tabs } from "@/components/ui/tabs";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { documentHref } from "@/modules/documents/wording";
import {
  exportBalances, exportMovements, storeOptions, type Balance, type Movement,
} from "@/modules/inventory/api";
import { useBalances, useExport, useMovements } from "@/modules/inventory/hooks";
import { productOptions } from "@/modules/products/api";
import { formatDateTime, formatNumber } from "@/utils/format";

import { DayFilter, DownloadButton, Numbers, PickFilter, dayOrEmpty, kg } from "./parts";

const StockTabs = () => (
  <Tabs label="Stock" items={[
    { href: "/stock", label: "In stock" }, { href: "/stock/movements", label: "Movements" }]} />
);

const product = <T extends Balance | Movement>(): Column<T> => ({
  header: "Product", cell: (row) => (
    <>
      <span className="font-medium">{row.product_name}</span>
      <span className="block text-sm text-muted">{row.product_code}</span>
      <span className="block text-sm text-muted md:hidden">{row.location.name}</span>
    </>
  ),
});
const store = <T extends Balance | Movement>(): Column<T> => ({
  header: "Store", wide: true, cell: (row) => (
    <>{row.location.name}<span className="block text-sm text-muted">{row.location.project.name}</span></>
  ),
});

export function StockList() {
  const { access } = useCompany();
  const params = useListParams(["project", "store", "empty"] as const);
  const { page, page_size, q } = params.query;
  const project = idOrEmpty(params.extra.project);
  const location = idOrEmpty(params.extra.store);
  const empty = params.extra.empty === "yes";
  const filter = useMemo(() => ({
    q, ...(project && { project_id: project }), ...(location && { location_id: location }),
    ...(empty && { include_empty: true }),
  }), [q, project, location, empty]);
  const file = useExport(exportBalances);
  return (
    <>
      <PageHeader title="Stock" actions={<>
        <DownloadButton name="stock" busy={file.isPending} load={() => file.mutateAsync(filter)} />
        {access.canAnywhere("stock_adjustments.create") && (
          <ButtonLink href="/stock-adjustments/new" look="primary">Add opening stock</ButtonLink>
        )}
      </>} />
      <StockTabs />
      <DataTable query={useBalances({ page, page_size, ...filter })} params={params}
        withStatus={false} filtered={Boolean(project || location || empty)}
        searchLabel="Search products" caption="Stock"
        rowKey={(row) => `${row.location.id}${row.product_id}${row.unit_id}`}
        filters={<>
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
          <PickFilter label="Store" name="stores" value={location} load={storeOptions}
            onChange={(id) => params.change({ store: id })} />
          <CheckFilter label="Show empty ones" checked={empty}
            onChange={(checked) => params.change({ empty: checked ? "yes" : "" })} />
        </>}
        empty={<EmptyState title="Nothing in stock yet">
          Enter what you have as opening stock, or receive goods with a GRN.
        </EmptyState>}
        columns={[product(), store(), {
          header: "In stock", align: "right", cell: (row) => (
            <Link href={`/stock/movements?store=${row.location.id}&product=${row.product_id}`}
              className="font-medium tabular-nums hover:underline">
              {formatNumber(row.quantity)} {row.unit_code}
            </Link>
          ),
        }]} />
    </>
  );
}

export function MovementList() {
  const params = useListParams(["store", "product", "from", "to"] as const);
  const { page, page_size, q } = params.query;
  const location = idOrEmpty(params.extra.store);
  const item = idOrEmpty(params.extra.product);
  const from = dayOrEmpty(params.extra.from);
  const to = dayOrEmpty(params.extra.to);
  const filter = useMemo(() => ({
    q, ...(location && { location_id: location }), ...(item && { product_id: item }),
    ...(from && { date_from: from }), ...(to && { date_to: to }),
  }), [q, location, item, from, to]);
  const file = useExport(exportMovements);
  return (
    <>
      <PageHeader title="Stock movements" actions={
        <DownloadButton name="stock-movements" busy={file.isPending}
          load={() => file.mutateAsync(filter)} />
      } />
      <StockTabs />
      <DataTable query={useMovements({ page, page_size, ...filter })} params={params}
        withStatus={false} filtered={Boolean(location || item || from || to)}
        searchLabel="Search products" caption="Stock movements" rowKey={(row) => String(row.id)}
        filters={<>
          <PickFilter label="Store" name="stores" value={location} load={storeOptions}
            onChange={(id) => params.change({ store: id })} />
          <PickFilter label="Product" name="products" value={item} load={productOptions}
            onChange={(id) => params.change({ product: id })} />
          <DayFilter label="From" value={from} onChange={(day) => params.change({ from: day })} />
          <DayFilter label="To" value={to} onChange={(day) => params.change({ to: day })} />
        </>}
        empty={<EmptyState title="No movements yet">
          Every receipt, issue and dispatch is listed here.
        </EmptyState>}
        columns={[product(), store(), {
          header: "Document", cell: (row) => (
            <>
              <Link href={documentHref(row.doc_type, row.document_id)} className="break-words hover:underline">
                {row.document_number}
              </Link>
              <span className="block text-sm text-muted">
                {formatDateTime(row.moved_at)}{row.is_reversal && " · cancelled"}
              </span>
            </>
          ),
        }, {
          header: "Quantity", align: "right", cell: (row) => (
            <Numbers>
              <span className={row.quantity.startsWith("-") ? "text-danger" : "text-ok"}>
                {row.quantity.startsWith("-") ? "" : "+"}{formatNumber(row.quantity)}
              </span> {row.unit_code}
              {row.weight_kg && <span className="block text-sm text-muted">{kg(row.weight_kg)}</span>}
            </Numbers>
          ),
        }, {
          header: "Left", wide: true, align: "right",
          cell: (row) => <Numbers>{formatNumber(row.balance_after)} {row.unit_code}</Numbers>,
        }]} />
    </>
  );
}
