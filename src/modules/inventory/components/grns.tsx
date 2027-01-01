"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { DataTable, Table } from "@/components/data-table";
import { ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { ComboboxField, TextAreaField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { isZero } from "@/lib/decimal";
import { createOnce } from "@/modules/documents/actions";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { STOCK_STATUSES, statusWords } from "@/modules/documents/wording";
import {
  gateOptions, incomingOptions, orderOptions, type GrnLine, type GrnRecord, type OrderOption,
  type StoreRef, type TripOption,
} from "@/modules/inventory/api";
import { grnHooks, useIncoming } from "@/modules/inventory/hooks";
import {
  grnFields, grnForm, grnSchema, linesFromOrder, linesFromTrip, type GrnInput, type GrnValues,
} from "@/modules/inventory/schemas";
import { formatDay, formatNumber, plural } from "@/utils/format";
import { newKey } from "@/utils/new-key";

import { StoreField, weightLook } from "./forms";
import {
  EditPage, Numbers, RowHeader, WithRecord, lineColumns, numberColumn, statusColumn, useActions,
} from "./parts";

export function GrnList() {
  const { access } = useCompany();
  const mayCreate = access.canAnywhere("grns.create");
  const params = useListParams(["state", "project"] as const);
  const { page, page_size, q } = params.query;
  const state = oneOf(STOCK_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const filter = useMemo(() => ({
    page, page_size, q, ...(state && { status: state }), ...(project && { project_id: project }),
  }), [page, page_size, q, state, project]);
  const coming = useIncoming(mayCreate).data?.total ?? 0;
  return (
    <>
      <PageHeader title="Goods receipts (GRN)"
        description={coming > 0 && `${plural(coming, "truck")} on the way to your stores`}
        actions={mayCreate && (
          <ButtonLink href="/grns/new" look="primary">Add goods receipt</ButtonLink>
        )} />
      <DataTable query={grnHooks.useList(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project)} searchLabel="Search number, order or supplier"
        caption="Goods receipts" rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Status" all="All statuses" value={state}
            options={STOCK_STATUSES.map((value) => ({ value, label: statusWords(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
        </>}
        empty={<EmptyState title="No goods receipts yet">
          Write one when goods arrive, from a purchase order or a dispatched truck.
        </EmptyState>}
        columns={[
          numberColumn("Goods receipt", (row) => row.document.title),
          {
            header: "Against", wide: true,
            cell: (row) => row.dispatch_number ?? row.purchase_order_number ?? "—",
          },
          {
            header: "Store", wide: true, cell: (row) => (
              <>{row.location.name}
                <span className="block text-sm text-muted">{row.document.project.name}</span></>
            ),
          },
          { header: "Date", wide: true, cell: (row) => formatDay(row.receipt_date) },
          statusColumn(),
        ]} />
    </>
  );
}

const LOOKS = {
  confirm: {
    title: "Take these goods into stock?", submit: "Confirm receipt", done: "Goods received.",
    text: "Rejected goods do not enter the stock. It cannot be edited afterwards.",
  },
  cancel: {
    title: "Cancel this goods receipt?", submit: "Cancel goods receipt",
    done: "Goods receipt cancelled.",
    text: "If the goods are in stock, they are taken out again.", reason: "Reason", danger: true,
  },
};

export const GrnDetail = ({ grnId }: { grnId: string }) => (
  <WithRecord query={grnHooks.useOne(grnId)}>{(row) => <Detail row={row} />}</WithRecord>
);

function Detail({ row }: { row: GrnRecord }) {
  const act = grnHooks.useAct(row.document.id);
  const actions = useActions(row.document, act.mutateAsync, LOOKS);
  return (
    <>
      <DocumentPage document={row.document} actions={<>{actions.buttons}{actions.menu}</>}
        details={[
          ["Store", row.location.name], ["Date", formatDay(row.receipt_date)],
          ["Supplier", row.supplier?.name], ["Purchase order", row.purchase_order_number],
          ["Dispatch", row.dispatch_number],
          ["Gate entry", row.gate_entry
            && `${row.gate_entry.doc_number}, ${row.gate_entry.vehicle_number}`],
          ["Challan number", row.challan_no], ["Remarks", row.remarks],
        ]}>
        <Section title="Items">
          <Table caption="Items" rows={row.items} rowKey={(item) => item.id} columns={[
            ...lineColumns<GrnLine>(),
            {
              header: "Accepted", align: "right", cell: (item) => (
                <Numbers>
                  <span className="font-medium">
                    {formatNumber(item.accepted_quantity)} {item.unit_code}
                  </span>
                  {!isZero(item.rejected_quantity) && (
                    <span className="block text-sm text-danger">
                      {formatNumber(item.rejected_quantity)} rejected: {item.reject_reason}
                    </span>
                  )}
                </Numbers>
              ),
            },
          ]} />
        </Section>
      </DocumentPage>
      {actions.dialog}
    </>
  );
}

export const NewGrn = () => (
  <>
    <PageHeader title="Add goods receipt" description="It is saved as a draft. Stock changes when you confirm it." />
    <GrnForm />
  </>
);

export const EditGrn = ({ grnId }: { grnId: string }) => (
  <EditPage query={grnHooks.useOne(grnId)} reload={grnHooks.useReload(grnId)}>
    {(row, onReload) => <GrnForm row={row} onReload={onReload} />}
  </EditPage>
);

function GrnForm({ row, onReload }: {
  row?: GrnRecord & { row_version: number }; onReload?: () => Promise<void>;
}) {
  const { company } = useCompany();
  const router = useRouter();
  const toast = useToast();
  const create = grnHooks.useCreate();
  const update = grnHooks.useUpdate(row?.document.id ?? "");
  const [key] = useState(newKey);
  const [source, setSource] = useState<"truck" | "order">("truck");
  // Where the chosen truck goes, or the project of the chosen order.
  const [place, setPlace] = useState<{ store?: StoreRef; project: string } | null>(
    row ? { store: row.location, project: row.document.project.id } : null);
  const form = useForm<GrnInput, unknown, GrnValues>({
    resolver: zodResolver(grnSchema), defaultValues: grnForm(row),
  });
  const { control } = form;
  const items = useFieldArray({ control, name: "items" });
  const error = form.formState.errors.items;

  function start(lines: GrnInput["items"], at: typeof place) {
    items.replace(lines);
    setPlace(at);
    form.setValue("gate_entry_id", null);
  }
  function change(next: typeof source) {
    setSource(next);
    start([], null);
    form.setValue("dispatch_id", null);
    form.setValue("purchase_order_id", null);
    form.setValue("location_id", null);
  }

  return (
    <Form form={form} submit={row ? "Save" : "Save draft"} onReload={onReload}
      onCancel={() => router.push(row ? `/grns/${row.document.id}` : "/grns")}
      onSubmit={async (values) => {
        const fields = grnFields(values);
        const saved = row
          ? await update.mutateAsync({ ...fields, row_version: row.row_version })
          : await createOnce(() => create.mutateAsync({ key, body: {
            ...fields, ...(source === "truck" ? { dispatch_id: values.dispatch_id }
              : { purchase_order_id: values.purchase_order_id, location_id: values.location_id }),
          } }));
        toast.done(`${saved.document.doc_number} was saved.`);
        router.push(`/grns/${saved.document.id}`);
      }}>
      <Section>
        {!row && (
          <fieldset className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
            <legend className="mb-1 text-sm font-medium">What are the goods from?</legend>
            {([["truck", "A dispatched truck"], ["order", "A purchase order"]] as const).map(
              ([value, label]) => (
                <label key={value} className="flex min-h-9 items-center gap-2">
                  <input type="radio" name="source" checked={source === value}
                    className="size-4 accent-brand" onChange={() => change(value)} />
                  {label}
                </label>
              ))}
          </fieldset>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {!row && source === "truck" && (
            <ComboboxField control={control} name="dispatch_id" label="Truck on its way"
              source={[company.id, "incoming"]} load={(q) => incomingOptions(company.id, q)}
              onPick={(option) => {
                const trip = (option as TripOption | null)?.trip;
                if (trip?.to_location) {
                  start(linesFromTrip(trip), {
                    store: trip.to_location, project: trip.to_location.project.id });
                }
              }} />
          )}
          {!row && source === "order" && (
            <>
              <ComboboxField control={control} name="purchase_order_id" label="Purchase order"
                source={[company.id, "orders", "grns"]}
                load={(q) => orderOptions(company.id, q, "grns")}
                onPick={(option) => {
                  const order = (option as OrderOption | null)?.order;
                  if (order) start(linesFromOrder(order), { project: order.project.id });
                }} />
              <StoreField control={control} name="location_id" label="Store" may="grns.create" />
            </>
          )}
          <ComboboxField key={place?.project} control={control} name="gate_entry_id"
            label="Gate entry" optional disabled={!place}
            source={[company.id, "gate-entries", place?.project]}
            load={(q) => gateOptions(company.id, place?.project ?? "", q)}
            selected={row?.gate_entry && {
              value: row.gate_entry.id,
              label: `${row.gate_entry.vehicle_number} · ${row.gate_entry.doc_number}` }} />
          <TextField control={control} name="challan_no" label="Challan number" optional />
        </div>
        {place?.store && (
          <p className="mt-3 text-sm text-muted">Goes into {place.store.name}, {place.store.project.name}.</p>
        )}
      </Section>
      <Section title="What arrived">
        {(error?.message ?? error?.root?.message) && (
          <p role="alert" className="mb-3 font-medium text-danger">{error?.message ?? error?.root?.message}</p>
        )}
        {items.fields.length === 0 && (
          <p className="text-muted">
            Choose {source === "truck" ? "the truck" : "the purchase order"} first. Its products show up here.
          </p>
        )}
        <ol className="divide-y divide-line">
          {items.fields.map((field, index) => (
            <ArrivedLine key={field.id} form={form} index={index}
              onRemove={() => items.remove(index)} />
          ))}
        </ol>
        <div className="mt-4">
          <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
        </div>
      </Section>
    </Form>
  );
}

function ArrivedLine({ form, index, onRemove }: {
  form: ReturnType<typeof useForm<GrnInput, unknown, GrnValues>>; index: number;
  onRemove: () => void;
}) {
  const { control } = form;
  const path = `items.${index}` as const;
  const line = useWatch({ control, name: path });
  if (!line) return null; // for a moment, while the line is being removed
  const { product, unit, most } = line.shown;
  return (
    <li className="py-4 first:pt-0">
      <RowHeader title={product} onRemove={onRemove} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <TextField control={control} name={`${path}.quantity`} label={`Arrived (${unit})`}
          inputMode="decimal" hint={most && `Expected: ${formatNumber(most)}`} />
        <TextField control={control} name={`${path}.weight_kg`} label="Weight (kg)"
          inputMode="decimal" {...weightLook(unit, true)} />
        <TextField control={control} name={`${path}.rejected_quantity`} label={`Rejected (${unit})`}
          optional inputMode="decimal" />
        {line.rejected_quantity && (
          <TextField control={control} name={`${path}.reject_reason`} label="Why rejected" />
        )}
      </div>
    </li>
  );
}
