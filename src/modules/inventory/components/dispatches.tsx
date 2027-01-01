"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { DataTable, Table } from "@/components/data-table";
import { ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { ComboboxField, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader, Section } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { createOnce } from "@/modules/documents/actions";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { DISPATCH_STATUSES, statusWords } from "@/modules/documents/wording";
import {
  KINDS, KIND_WORDS, customerOptions, orderOptions, type CustomerOption, type Dispatch,
  type DispatchRecord, type Kind, type OrderOption,
} from "@/modules/inventory/api";
import { dispatchHooks, useDeliver } from "@/modules/inventory/hooks";
import {
  deliveryBody, deliveryForm, deliverySchema, dispatchBody, dispatchForm, dispatchSchema,
  linesOfOrder, newDispatchLine, type DispatchInput, type DispatchValues,
} from "@/modules/inventory/schemas";
import { formatDateTime, formatDay, formatNumber } from "@/utils/format";
import { newKey } from "@/utils/new-key";

import { ProductLine, StoreField, TruckFields } from "./forms";
import {
  EditPage, Numbers, RowHeader, WithRecord, kg, lineColumns, numberColumn, statusColumn,
  truckDetails, useActions,
} from "./parts";

const from = (row: Dispatch) => row.from_location?.name ?? row.supplier?.name ?? "—";
const to = (row: Dispatch) => row.customer?.name ?? row.to_location?.name ?? "—";

export function DispatchList() {
  const { access } = useCompany();
  const params = useListParams(["state", "project", "kind"] as const);
  const { page, page_size, q } = params.query;
  const state = oneOf(DISPATCH_STATUSES, params.extra.state);
  const kind = oneOf(KINDS, params.extra.kind) as Kind | "";
  const project = idOrEmpty(params.extra.project);
  const filter = useMemo(() => ({
    page, page_size, q, ...(state && { status: state }), ...(kind && { kind }),
    ...(project && { project_id: project }),
  }), [page, page_size, q, state, kind, project]);
  return (
    <>
      <PageHeader title="Dispatches" actions={access.canAnywhere("dispatches.create") && (
        <ButtonLink href="/dispatches/new" look="primary">Add dispatch</ButtonLink>
      )} />
      <DataTable query={dispatchHooks.useList(filter)} params={params} withStatus={false}
        filtered={Boolean(state || kind || project)} searchLabel="Search truck, number or customer"
        caption="Dispatches" rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Kind" all="All kinds" value={kind}
            options={KINDS.map((value) => ({ value, label: KIND_WORDS[value] }))}
            onChange={(value) => params.change({ kind: value })} />
          <SelectFilter label="Status" all="All statuses" value={state}
            options={DISPATCH_STATUSES.map((value) => ({ value, label: statusWords(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
        </>}
        empty={<EmptyState title="No dispatches yet">
          Each one says which truck carries how many kg of which product.
        </EmptyState>}
        columns={[
          numberColumn<Dispatch>("Dispatch", (row) => row.vehicle.number),
          {
            header: "From and to", wide: true, cell: (row) => (
              <>{from(row)} → {to(row)}
                <span className="block text-sm text-muted">{KIND_WORDS[row.kind]}</span></>
            ),
          },
          {
            header: "Sent", wide: true,
            cell: (row) => (row.dispatched_at ? formatDateTime(row.dispatched_at) : "—"),
          },
          { header: "Weight", align: "right", cell: (row) => <Numbers>{kg(row.weight_kg)}</Numbers> },
          statusColumn(),
        ]} />
    </>
  );
}

const LOOKS = {
  confirm: {
    title: "Is the truck leaving?", submit: "Send truck", done: "The truck is on its way.",
    text: "Goods from your store are taken out of stock. It cannot be edited afterwards.",
  },
  cancel: {
    title: "Cancel this dispatch?", submit: "Cancel dispatch", done: "Dispatch cancelled.",
    text: "If the truck had left your store, its goods go back into stock.", reason: "Reason",
    danger: true,
  },
};

export const DispatchDetail = ({ dispatchId }: { dispatchId: string }) => (
  <WithRecord query={dispatchHooks.useOne(dispatchId)}>{(row) => <Detail row={row} />}</WithRecord>
);

function Detail({ row }: { row: DispatchRecord }) {
  const act = dispatchHooks.useAct(row.document.id);
  const actions = useActions(row.document, act.mutateAsync, LOOKS);
  const [delivering, setDelivering] = useState(false);
  const arrived = row.document.status === "DELIVERED";
  return (
    <>
      <DocumentPage document={row.document}
        actions={<>
          {actions.buttons}
          {actions.may("deliver") && (
            <Button look="primary" onClick={() => setDelivering(true)}>Mark as delivered</Button>
          )}
          {actions.menu}
        </>}
        details={[
          ["Kind", KIND_WORDS[row.kind]], ["From", from(row)], ["To", to(row)],
          ["Delivery address", row.delivery_address],
          ["Purchase order", row.purchase_order_number], ...truckDetails(row),
          ["Expected on", formatDay(row.expected_on)], ["E-way bill", row.eway_bill_no],
          ["LR number", row.lr_no], ["Challan number", row.challan_no],
          ["Sent", row.dispatched_at && formatDateTime(row.dispatched_at)],
          ["Arrived", row.delivered_at && `${formatDateTime(row.delivered_at)}, ${row.received_by}`],
          ["Remarks", row.remarks],
        ]}>
        {row.document.status === "DISPATCHED" && row.kind !== "CUSTOMER" && (
          <Alert tone="info" className="mb-5">
            On its way to {to(row)}. A goods receipt (GRN) there takes the goods into stock.
          </Alert>
        )}
        <Section title="Items">
          <Table caption="Items" rows={row.items} rowKey={(item) => item.id} columns={[
            ...lineColumns<DispatchRecord["items"][number]>(),
            ...(arrived ? [{
              header: "Received", align: "right" as const,
              cell: (item: DispatchRecord["items"][number]) => (
                <Numbers>
                  {formatNumber(item.received_quantity ?? "0")} {item.unit_code}
                  <span className="block text-sm text-muted">{kg(item.received_weight_kg)}</span>
                </Numbers>
              ),
            }] : []),
          ]} />
        </Section>
      </DocumentPage>
      {actions.dialog}
      {delivering && <DeliverDialog row={row} onClose={() => setDelivering(false)} />}
    </>
  );
}

function DeliverDialog({ row, onClose }: { row: DispatchRecord; onClose: () => void }) {
  const save = useDeliver(row.document.id);
  const toast = useToast();
  const [version] = useState(row.document.row_version);
  const form = useForm({
    resolver: zodResolver(deliverySchema), defaultValues: deliveryForm(row),
  });
  const { control } = form;
  return (
    <Dialog wide title="What did the customer receive?" onClose={onClose}
      description="Correct the numbers if something is missing.">
      <Form form={form} submit="Mark as delivered" cancelLabel="Go back" onCancel={onClose}
        outdated={["STATUS_NOT_ALLOWED"]} onReload={async () => onClose()}
        onSubmit={async (values) => {
          await save.mutateAsync({ ...deliveryBody(values), row_version: version });
          toast.done("Delivery saved.");
          onClose();
        }}>
        <TextField control={control} name="received_by" label="Received by" autoFocus />
        <ol className="divide-y divide-line">
          {row.items.map((item, index) => (
            <li key={item.id} className="py-4">
              <RowHeader title={item.product_name} />
              <div className="grid grid-cols-2 gap-4">
                <TextField control={control} name={`items.${index}.received_quantity`}
                  label={`Quantity (${item.unit_code})`} inputMode="decimal" />
                <TextField control={control} name={`items.${index}.received_weight_kg`}
                  label="Weight (kg)" inputMode="decimal" />
              </div>
            </li>
          ))}
        </ol>
      </Form>
    </Dialog>
  );
}

export const NewDispatch = () => (
  <>
    <PageHeader title="Add dispatch" description="It is saved as a draft. Stock changes when the truck is sent." />
    <DispatchForm />
  </>
);

export const EditDispatch = ({ dispatchId }: { dispatchId: string }) => (
  <EditPage query={dispatchHooks.useOne(dispatchId)} reload={dispatchHooks.useReload(dispatchId)}>
    {(row, onReload) => <DispatchForm row={row} onReload={onReload} />}
  </EditPage>
);

function DispatchForm({ row, onReload }: {
  row?: DispatchRecord & { row_version: number }; onReload?: () => Promise<void>;
}) {
  const { company } = useCompany();
  const router = useRouter();
  const toast = useToast();
  const create = dispatchHooks.useCreate();
  const update = dispatchHooks.useUpdate(row?.document.id ?? "");
  const [key] = useState(newKey);
  const form = useForm<DispatchInput, unknown, DispatchValues>({
    resolver: zodResolver(dispatchSchema), defaultValues: dispatchForm(row),
  });
  const { control } = form;
  const items = useFieldArray({ control, name: "items" });
  const kind = useWatch({ control, name: "kind" });
  const inbound = kind === "INBOUND";
  const error = form.formState.errors.items;
  return (
    <Form form={form} submit={row ? "Save" : "Save draft"} onReload={onReload}
      onCancel={() => router.push(row ? `/dispatches/${row.document.id}` : "/dispatches")}
      onSubmit={async (values) => {
        const { kind: chosen, ...body } = dispatchBody(values);
        const saved = row
          ? await update.mutateAsync({ ...body, row_version: row.row_version })
          : await createOnce(() => create.mutateAsync({ key, body: { kind: chosen, ...body } }));
        toast.done(`${saved.document.doc_number} was saved.`);
        router.push(`/dispatches/${saved.document.id}`);
      }}>
      <Section>
        <div className="grid gap-4 sm:grid-cols-2">
          {!row && (
            <SelectField control={control} name="kind" label="Where does it go?"
              options={KINDS.map((value) => ({ value, label: KIND_WORDS[value] }))} />
          )}
          {inbound ? (
            <ComboboxField control={control} name="purchase_order_id" label="Purchase order"
              disabled={Boolean(row)}
              source={[company.id, "orders", "dispatches"]}
              load={(q) => orderOptions(company.id, q, "dispatches")}
              selected={row?.purchase_order_id ? {
                value: row.purchase_order_id, label: row.purchase_order_number ?? "" } : null}
              onPick={(option) => {
                const order = (option as OrderOption | null)?.order;
                if (order) items.replace(linesOfOrder(order));
              }} />
          ) : (
            <StoreField control={control} name="from_location_id" label="From store"
              may="dispatches.create" selected={row?.from_location} />
          )}
          {kind === "CUSTOMER" ? (
            <ComboboxField control={control} name="customer_id" label="Customer"
              source={[company.id, "customers", "dispatches"]}
              load={(q) => customerOptions(company.id, q)}
              selected={row?.customer && { value: row.customer.id, label: row.customer.name }}
              onPick={(option) => form.setValue("delivery_address",
                (option as CustomerOption | null)?.address?.slice(0, 500) ?? "")} />
          ) : (
            <StoreField control={control} name="to_location_id" label="To store"
              may={inbound ? "dispatches.create" : undefined} selected={row?.to_location} />
          )}
          <TextField control={control} name="expected_on" label="Expected on" optional type="date" />
          {kind === "CUSTOMER" && (
            <div className="sm:col-span-2">
              <TextAreaField control={control} name="delivery_address" label="Delivery address" optional rows={2} />
            </div>
          )}
        </div>
      </Section>
      <Section title="Truck">
        <TruckFields form={form} row={row} />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TextField control={control} name="eway_bill_no" label="E-way bill number" optional />
          <TextField control={control} name="lr_no" label="LR number" optional />
          <TextField control={control} name="challan_no" label="Challan number" optional />
        </div>
      </Section>
      <Section title="What is on the truck">
        {(error?.message ?? error?.root?.message) && (
          <p role="alert" className="mb-3 font-medium text-danger">{error?.message ?? error?.root?.message}</p>
        )}
        <Lines inbound={inbound} form={form} items={items} />
        <div className="mt-4">
          <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
        </div>
      </Section>
    </Form>
  );
}

function Lines({ inbound, form, items }: {
  inbound: boolean; form: ReturnType<typeof useForm<DispatchInput, unknown, DispatchValues>>;
  items: ReturnType<typeof useFieldArray<DispatchInput, "items">>;
}) {
  const fromOrder = items.fields.some((item) => item.po_item_id);
  if (inbound && !fromOrder) {
    return <p className="text-muted">Choose the purchase order first. Its products show up here.</p>;
  }
  return (
    <>
      <ol className="divide-y divide-line">
        {items.fields.map((field, index) => (
          <ProductLine key={field.id} form={form} index={index} fixed={inbound} weightNeeded
            onRemove={() => items.remove(index)} />
        ))}
      </ol>
      {!inbound && (
        <div className="pt-3">
          <Button onClick={() => items.append(newDispatchLine())}>Add product</Button>
        </div>
      )}
    </>
  );
}
