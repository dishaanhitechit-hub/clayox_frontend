"use client";

import { useMemo } from "react";

import { Table, type Column } from "@/components/data-table";
import { ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { PageHeader, Section } from "@/components/ui/section";
import { useListParams } from "@/hooks/use-list-params";
import { isZero } from "@/lib/decimal";
import {
  GROUPS, KINDS, KIND_WORDS, exportDispatches, vehicleOptions, type Group, type Kind,
  type Report, type ReportRow,
} from "@/modules/inventory/api";
import { useExport, useReport } from "@/modules/inventory/hooks";
import { productOptions } from "@/modules/products/api";
import { formatDay, formatNumber } from "@/utils/format";

import {
  DayFilter, DownloadButton, Numbers, PickFilter, WithRecord, dayOrEmpty, kg,
} from "./parts";

const GROUP_WORDS: Record<Group, string> = {
  vehicle: "Truck", product: "Product", date: "Day", destination: "Destination",
};

export function TruckReport() {
  const params = useListParams(
    ["by", "kind", "project", "truck", "product", "from", "to"] as const);
  const { extra, change } = params;
  const group = (oneOf(GROUPS, extra.by) || "vehicle") as Group;
  const kind = oneOf(KINDS, extra.kind) as Kind | "";
  const project = idOrEmpty(extra.project);
  const truck = idOrEmpty(extra.truck);
  const product = idOrEmpty(extra.product);
  const from = dayOrEmpty(extra.from);
  const to = dayOrEmpty(extra.to);
  const filter = useMemo(() => ({
    ...(kind && { kind }), ...(project && { project_id: project }),
    ...(truck && { vehicle_id: truck }), ...(product && { product_id: product }),
    ...(from && { date_from: from }), ...(to && { date_to: to }),
  }), [kind, project, truck, product, from, to]);
  const file = useExport(exportDispatches);
  return (
    <>
      <PageHeader title="Truck report" description="Trucks that were sent. Drafts and cancelled ones are left out."
        actions={<DownloadButton name="dispatches" busy={file.isPending}
          load={() => file.mutateAsync(filter)} />} />
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <SelectFilter label="Show by" all="By truck" value={group === "vehicle" ? "" : group}
          options={GROUPS.slice(1).map((value) => ({ value, label: `By ${GROUP_WORDS[value].toLowerCase()}` }))}
          onChange={(value) => change({ by: value })} />
        <DayFilter label="From" value={from} onChange={(day) => change({ from: day })} />
        <DayFilter label="To" value={to} onChange={(day) => change({ to: day })} />
        <SelectFilter label="Kind" all="All kinds" value={kind}
          options={KINDS.map((value) => ({ value, label: KIND_WORDS[value] }))}
          onChange={(value) => change({ kind: value })} />
        <PickFilter label="Truck" name="trucks" value={truck} load={vehicleOptions}
          onChange={(id) => change({ truck: id })} />
        <PickFilter label="Product" name="products" value={product} load={productOptions}
          onChange={(id) => change({ product: id })} />
        <ProjectFilter value={project} onChange={(id) => change({ project: id })} />
      </div>
      <WithRecord query={useReport({ ...filter, group_by: group })}>
        {(report) => <Loaded report={report} group={group} />}
      </WithRecord>
    </>
  );
}

function Loaded({ report, group }: { report: Report; group: Group }) {
  const columns: Column<ReportRow>[] = [
    {
      header: GROUP_WORDS[group],
      cell: (row) => <span className="font-medium">{group === "date" ? formatDay(row.label) : row.label}</span>,
    },
    { header: "Trips", align: "right", cell: (row) => <Numbers>{row.trips}</Numbers> },
    ...(group === "product" ? [{
      header: "Quantity", wide: true, align: "right" as const,
      cell: (row: ReportRow) => <Numbers>{formatNumber(row.quantity ?? "0")} {row.unit_code}</Numbers>,
    }] : []),
    { header: "Sent", align: "right", cell: (row) => <Numbers>{kg(row.sent_kg)}</Numbers> },
    { header: "On the way", wide: true, align: "right", cell: (row) => <Numbers>{kg(row.in_transit_kg)}</Numbers> },
    { header: "Received", wide: true, align: "right", cell: (row) => <Numbers>{kg(row.received_kg)}</Numbers> },
    {
      header: "Short", align: "right", cell: (row) => (
        <Numbers>{isZero(row.difference_kg)
          ? "—" : <span className="text-danger">{kg(row.difference_kg)}</span>}</Numbers>
      ),
    },
  ];
  return (
    <>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {([["Trips", formatNumber(String(report.trips))], ["Sent", kg(report.sent_kg)],
          ["On the way", kg(report.in_transit_kg)], ["Received", kg(report.received_kg)],
          ["Short", kg(report.difference_kg)]] as const).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Section>
        {report.rows.length === 0
          ? <p className="text-muted">No trucks were sent in this period.</p>
          : <Table caption="Truck report" rows={report.rows} rowKey={(row) => row.key} columns={columns} />}
      </Section>
    </>
  );
}
