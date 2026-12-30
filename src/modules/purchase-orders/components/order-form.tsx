"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useWatch, type Control, type UseFormReturn } from "react-hook-form";

import { Combobox } from "@/components/combobox";
import { ComboboxField, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { LineTotals } from "@/components/line-totals";
import { Button } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { Alert, EmptyState, ErrorState, Loading, NoAccess } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { areaKey, useCompanyQuery } from "@/hooks/use-company-data";
import { estimateLine, sum } from "@/lib/decimal";
import { stateOptions } from "@/lib/gst-states";
import { createOnce } from "@/modules/documents/actions";
import {
  supplierOptions, type OrderRecord, type SupplierOption,
} from "@/modules/purchase-orders/api";
import {
  useCreateOrder, useOrder, useReloadOrder, useUpdateOrder,
} from "@/modules/purchase-orders/hooks";
import {
  lineFrom, orderSchema, toBody, toForm, type OrderInput, type OrderLine, type OrderValues,
} from "@/modules/purchase-orders/schemas";
import {
  convertibleOptions, getRequisition, listConvertibleItems, type RequisitionOption,
} from "@/modules/requisitions/api";
import { formatMoney, formatNumber } from "@/utils/format";
import { newKey } from "@/utils/new-key";

type FormApi = UseFormReturn<OrderInput, unknown, OrderValues>;
type FormControl = Control<OrderInput, unknown, OrderValues>;
const STATES = stateOptions("The company's own state");

/** What a new order starts with: the lines of one approved requisition, if any. */
interface Start { projectId: string | null; lines: OrderLine[] }

async function linesOf(companyId: string, requisitionId: string): Promise<Start> {
  const [requisition, items] = await Promise.all([
    getRequisition(companyId, requisitionId), listConvertibleItems(companyId, requisitionId),
  ]);
  const { doc_number, project } = requisition.document;
  return { projectId: project.id, lines: items.map((item) => lineFrom(item, doc_number)) };
}

export function NewOrder({ requisitionId }: { requisitionId: string }) {
  // Each new form asks again: a remembered balance could be out of date.
  const [visit] = useState(newKey);
  const query = useCompanyQuery("requisitions", ["lines", requisitionId, visit],
    (id) => linesOf(id, requisitionId), { enabled: requisitionId !== "" });
  if (requisitionId && !query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return (
    <>
      <PageHeader title="Add purchase order"
        description="It is made from approved requisitions of one project, and saved as a draft." />
      <OrderForm start={query.data ?? { projectId: null, lines: [] }} />
    </>
  );
}

export function EditOrder({ orderId }: { orderId: string }) {
  const query = useOrder(orderId);
  const reload = useReloadOrder(orderId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const { document } = query.data;
  if (!document.available_actions.includes("edit")) return <NoAccess />;
  return (
    <>
      <PageHeader title={`Edit ${document.doc_number}`} />
      <EditingVersion record={withVersion(query.data)}
        reload={async () => withVersion(await reload())}>
        {(version, onReload) => (
          <OrderForm order={version} onReload={onReload}
            start={{ projectId: version.document.project.id, lines: [] }} />
        )}
      </EditingVersion>
    </>
  );
}

/** The version of an order is the version of its document. */
const withVersion = (order: OrderRecord) => ({ ...order, row_version: order.document.row_version });

function OrderForm({ order, start, onReload }: {
  order?: OrderRecord & { row_version: number }; start: Start; onReload?: () => Promise<void>;
}) {
  const { company, access } = useCompany();
  const router = useRouter();
  const toast = useToast();
  const create = useCreateOrder();
  const update = useUpdateOrder(order?.document.id ?? "");
  const [key] = useState(newKey);
  const [projectId, setProjectId] = useState(start.projectId);
  const form = useForm<OrderInput, unknown, OrderValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: order ? toForm(order) : { ...toForm(), items: start.lines },
  });
  const { control } = form;
  const items = useFieldArray({ control, name: "items" });
  const listError = form.formState.errors.items?.message ?? form.formState.errors.items?.root?.message;
  const issued = order !== undefined && order.issued_revision_no !== null;
  const seesSuppliers = access.canAnywhere("purchase_orders.create");

  function add(source: Start) {
    const present = new Set(form.getValues("items").map((line) => line.requisition_item_id));
    const fresh = source.lines.filter((line) => !present.has(line.requisition_item_id));
    if (fresh.length > 0) {
      items.append(fresh);
      setProjectId(source.projectId);
    }
    return fresh.length;
  }

  function remove(index: number) {
    items.remove(index);
    // Without lines, any project can be chosen again.
    if (!order && items.fields.length === 1) setProjectId(null);
  }

  return (
    <Form form={form} submit={order ? "Save" : "Save draft"} onReload={onReload}
      onCancel={() => router.push(order ? `/purchase-orders/${order.document.id}` : "/purchase-orders")}
      onSubmit={async (values) => {
        const body = toBody(values);
        const saved = order
          ? await update.mutateAsync({ ...body, row_version: order.row_version })
          : await createOnce(() => create.mutateAsync({ key, body }));
        toast.done(order ? "Purchase order saved." : `${saved.document.doc_number} was saved.`);
        router.push(`/purchase-orders/${saved.document.id}`);
      }}>
      <Section>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          {issued || !seesSuppliers ? (
            <div>
              <p className="mb-1 text-sm font-semibold">Supplier</p>
              {order && <p className="py-1">{order.supplier.name}</p>}
              <p className="text-sm text-muted">
                {issued ? "The supplier already has this order, so it cannot be another one."
                  : "To choose another one, you need the right to create orders."}
              </p>
            </div>
          ) : (
            <ComboboxField control={control} name="supplier_id" label="Supplier"
              source={[company.id, "order-suppliers"]} load={(q) => supplierOptions(company.id, q)}
              selected={order && { value: order.supplier.id, label: order.supplier.name }}
              onPick={(option) => {
                const terms = (option as SupplierOption | null)?.paymentTerms;
                if (terms && !form.getValues("payment_terms")) form.setValue("payment_terms", terms);
              }} />
          )}
          <SelectField control={control} name="place_of_supply" label="Place of supply" options={STATES}
            hint="Decides between CGST with SGST, and IGST." />
          <TextField control={control} name="expected_delivery" label="Expected delivery" optional
            type="date" hint="Needed before you can submit." />
          <TextField control={control} name="payment_terms" label="Payment terms" optional />
          <TextField control={control} name="delivery_terms" label="Delivery terms" optional />
          <TextField control={control} name="delivery_address" label="Delivery address" optional />
          <div className="sm:col-span-2">
            <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
          </div>
        </div>
      </Section>
      <Section title="Lines">
        <AddRequisition projectId={projectId} onAdd={add} />
        {listError && <p role="alert" className="px-4 pt-3 font-medium text-danger sm:px-5">{listError}</p>}
        {items.fields.length === 0 && (
          <EmptyState title="No lines yet">Choose an approved requisition above.</EmptyState>
        )}
        <ol className="divide-y divide-line">
          {items.fields.map((field, index) => (
            <LineFields key={field.id} form={form} index={index} onRemove={() => remove(index)} />
          ))}
        </ol>
        <Estimate control={control} />
      </Section>
    </Form>
  );
}

function AddRequisition({ projectId, onAdd }: {
  projectId: string | null; onAdd: (source: Start) => number;
}) {
  const { company, access } = useCompany();
  const client = useQueryClient();
  const [chosen, setChosen] = useState<RequisitionOption | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast();

  async function add() {
    if (!chosen) return;
    setBusy(true);
    setNote(null);
    try {
      // Always the balance of this moment, never a remembered one.
      const source = await client.fetchQuery({
        queryKey: areaKey(company.id, "requisitions", "lines", chosen.value),
        queryFn: () => linesOf(company.id, chosen.value), staleTime: 0,
      });
      if (onAdd(source) === 0) setNote(`Nothing more to add from ${chosen.label}.`);
      setChosen(null);
    } catch (error) {
      toast.failed(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-b border-line px-4 py-3 sm:px-5">
      <div className="flex flex-wrap gap-2">
        <div className="min-w-48 grow sm:max-w-sm">
          <Combobox label="Approved requisition" placeholder="Find an approved requisition…" clearable
            value={chosen} onChange={(option) => setChosen(option)}
            source={[company.id, "convertible", projectId]}
            load={async (q) => (await convertibleOptions(company.id, projectId, q))
              .filter((option) => access.canInProject("purchase_orders.create", option.projectId!))} />
        </div>
        <Button disabled={!chosen} busy={busy} onClick={add}>Add its lines</Button>
      </div>
      {projectId && <p className="mt-1 text-sm text-muted">Only requisitions of the same project.</p>}
      {note && <Alert tone="info" className="mt-2">{note}</Alert>}
    </div>
  );
}

function LineFields({ form, index, onRemove }: {
  form: FormApi; index: number; onRemove: () => void;
}) {
  const { control } = form;
  const path = `items.${index}` as const;
  const line = useWatch({ control, name: path });
  if (!line) return null; // for a moment, while the line is being removed
  const { product, unit, requisition, most, issued } = line.shown;
  const estimate = estimateLine({
    quantity: line.quantity, price: line.unit_price, rate: line.gst_rate, discount: line.discount,
  });
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold break-words">{index + 1}. {product}</h3>
          <p className="text-sm text-muted">
            {requisition} · up to {formatNumber(most)} {unit} can be ordered
          </p>
        </div>
        {issued ? (
          <Button look="quiet" aria-label={`Set line ${index + 1} to 0`}
            onClick={() => form.setValue(`${path}.quantity`, "0", { shouldDirty: true })}>
            Take out
          </Button>
        ) : (
          <Button look="quiet" onClick={onRemove} aria-label={`Remove line ${index + 1}`}
            icon={<Trash2 className="size-4" aria-hidden />}>Remove</Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <TextField control={control} name={`${path}.quantity`} label={`Quantity (${unit})`} inputMode="decimal"
          hint={issued && "The supplier has this line, so 0 takes it out."} />
        <TextField control={control} name={`${path}.unit_price`} label="Price per unit" inputMode="decimal" />
        <TextField control={control} name={`${path}.discount`} label="Discount on the line" optional inputMode="decimal" />
        <TextField control={control} name={`${path}.gst_rate`} label="GST %" inputMode="decimal" />
        <div className="col-span-2">
          <TextField control={control} name={`${path}.description`} label="Description" optional />
        </div>
        <div className="col-span-2">
          <TextField control={control} name={`${path}.specification`} label="Specification" optional />
        </div>
      </div>
      <p className="mt-3 text-right text-sm text-muted">
        Estimate with GST:{" "}
        <span className="font-semibold text-ink tabular-nums">
          {estimate ? formatMoney(estimate.total) : "—"}
        </span>
      </p>
    </li>
  );
}

function Estimate({ control }: { control: FormControl }) {
  const lines = (useWatch({ control, name: "items" }) ?? []).map((line) => estimateLine({
    quantity: line.quantity, price: line.unit_price, rate: line.gst_rate, discount: line.discount,
  })).filter((line) => line !== null);
  if (lines.length === 0) return null;
  return (
    <LineTotals note="An estimate. The exact amounts are calculated when you save."
      rows={[
        ["Before GST", formatMoney(sum(lines.map((line) => line.net)))],
        ["GST", formatMoney(sum(lines.map((line) => line.tax)))],
        ["Total", formatMoney(sum(lines.map((line) => line.total)))],
      ]} />
  );
}
