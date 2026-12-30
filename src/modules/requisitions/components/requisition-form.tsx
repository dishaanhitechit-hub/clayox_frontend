"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useWatch, type Control, type UseFormReturn } from "react-hook-form";

import { ComboboxField, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { LineTotals } from "@/components/line-totals";
import { Button } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading, NoAccess } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { estimateLine, plain, sum } from "@/lib/decimal";
import { words } from "@/lib/words";
import { costCentreOptions } from "@/modules/cost-centres/api";
import { departmentOptions } from "@/modules/departments/api";
import { useDepartment } from "@/modules/departments/hooks";
import { createOnce } from "@/modules/documents/actions";
import { productOptions, unitOptions, type ProductOption } from "@/modules/products/api";
import { projectOptions } from "@/modules/projects/api";
import { PRIORITIES, type RequisitionRecord } from "@/modules/requisitions/api";
import {
  useCreateRequisition, useReloadRequisition, useRequisition, useUpdateRequisition,
} from "@/modules/requisitions/hooks";
import {
  newItem, requisitionSchema, toBody, toForm, type RequisitionInput, type RequisitionValues,
} from "@/modules/requisitions/schemas";
import { formatMoney } from "@/utils/format";
import { newKey } from "@/utils/new-key";

type FormApi = UseFormReturn<RequisitionInput, unknown, RequisitionValues>;
type FormControl = Control<RequisitionInput, unknown, RequisitionValues>;

export function NewRequisition() {
  return (
    <>
      <PageHeader title="Add requisition" description="It is saved as a draft. You send it for approval afterwards." />
      <RequisitionForm />
    </>
  );
}

export function EditRequisition({ requisitionId }: { requisitionId: string }) {
  const query = useRequisition(requisitionId);
  const reload = useReloadRequisition(requisitionId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  if (!query.data.document.available_actions.includes("edit")) return <NoAccess />;
  return (
    <>
      <PageHeader title={`Edit ${query.data.document.doc_number}`} />
      <EditingVersion record={withVersion(query.data)}
        reload={async () => withVersion(await reload())}>
        {(version, onReload) => <RequisitionForm requisition={version} onReload={onReload} />}
      </EditingVersion>
    </>
  );
}

/** The version of a requisition is the version of its document. */
const withVersion = (row: RequisitionRecord) =>
  ({ ...row, row_version: row.document.row_version });

function RequisitionForm({ requisition, onReload }: {
  requisition?: RequisitionRecord & { row_version: number }; onReload?: () => Promise<void>;
}) {
  const { company, access } = useCompany();
  const router = useRouter();
  const toast = useToast();
  const create = useCreateRequisition();
  const update = useUpdateRequisition(requisition?.document.id ?? "");
  const [key] = useState(newKey);
  const form = useForm<RequisitionInput, unknown, RequisitionValues>({
    resolver: zodResolver(requisitionSchema), defaultValues: toForm(requisition),
  });
  const { control } = form;
  const items = useFieldArray({ control, name: "items" });
  const projectId = useWatch({ control, name: "project_id" });
  const department = useDepartment(requisition?.document.department_id ?? null).data;
  const listError = form.formState.errors.items?.message ?? form.formState.errors.items?.root?.message;
  const back = requisition ? `/requisitions/${requisition.document.id}` : "/requisitions";

  return (
    <Form form={form} submit={requisition ? "Save" : "Save draft"} onReload={onReload}
      onCancel={() => router.push(back)}
      onSubmit={async (values) => {
        const { project_id, fields } = toBody(values);
        const saved = requisition
          ? await update.mutateAsync({ ...fields, row_version: requisition.row_version })
          : await createOnce(() => create.mutateAsync({ key, body: { project_id, ...fields } }));
        toast.done(requisition ? "Requisition saved." : `${saved.document.doc_number} was saved.`);
        router.push(`/requisitions/${saved.document.id}`);
      }}>
      <Section>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          {!requisition && (
            <ComboboxField control={control} name="project_id" label="Project"
              source={[company.id, "projects", "requisitions"]}
              load={async (q) => (await projectOptions(company.id, q))
                .filter(({ value }) => access.canInProject("requisitions.create", value))}
              // CC codes belong to a project.
              onPick={() => form.setValue("cost_centre_id", null)} />
          )}
          <ComboboxField control={control} name="department_id" label="Department" optional
            source={[company.id, "departments"]} load={(q) => departmentOptions(company.id, q)}
            selected={department && { value: department.id, label: department.name }} />
          <ComboboxField key={projectId} control={control} name="cost_centre_id" label="CC code" optional
            disabled={!projectId} source={[company.id, "cost-centres", projectId]}
            load={(q) => costCentreOptions(company.id, projectId, q)}
            hint={projectId ? "Needed before you can submit." : "Choose the project first."}
            selected={requisition?.cost_centre && {
              value: requisition.cost_centre.id, label: requisition.cost_centre.code,
            }} />
          <TextField control={control} name="required_date" label="Required by" optional type="date"
            hint="Needed before you can submit." />
          <SelectField control={control} name="priority" label="Priority"
            options={PRIORITIES.map((value) => ({ value, label: words(value) }))} />
          <TextField control={control} name="purpose" label="Purpose" optional maxLength={500}
            placeholder="Roof slab, block B" />
          <div className="sm:col-span-2">
            <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
          </div>
        </div>
      </Section>
      <Section title="Items">
        {listError && <p role="alert" className="px-4 pt-3 font-medium text-danger sm:px-5">{listError}</p>}
        <ol className="divide-y divide-line">
          {items.fields.map((field, index) => (
            <ItemFields key={field.id} form={form} index={index} onRemove={() => items.remove(index)} />
          ))}
        </ol>
        <div className="border-t border-line px-4 py-3 sm:px-5">
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => items.append(newItem())}>
            Add item
          </Button>
        </div>
        <Estimate control={control} />
      </Section>
    </Form>
  );
}

function ItemFields({ form, index, onRemove }: {
  form: FormApi; index: number; onRemove: () => void;
}) {
  const { company } = useCompany();
  const { control } = form;
  const path = `items.${index}` as const;
  const line = useWatch({ control, name: path });
  if (!line) return null; // for a moment, while the line is being removed
  const estimate = estimateLine({
    quantity: line.quantity, price: line.est_unit_price, rate: line.tax_rate,
  });
  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-semibold">Line {index + 1}</h3>
        <Button look="quiet" onClick={onRemove} aria-label={`Remove line ${index + 1}`}
          icon={<Trash2 className="size-4" aria-hidden />}>Remove</Button>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
        <div className="col-span-2 lg:col-span-4">
          <ComboboxField control={control} name={`${path}.product_id`} label="Product"
            source={[company.id, "products"]} load={(q) => productOptions(company.id, q)}
            selected={{ value: line.product_id, label: line.product_name }}
            onPick={(option) => {
              const product = (option as ProductOption | null)?.product;
              if (!product) return;
              // The usual unit and GST rate of this product. Both can be changed.
              form.setValue(`${path}.product_name`, product.name);
              form.setValue(`${path}.unit_id`, product.unit_id);
              form.setValue(`${path}.unit_code`, product.unit_code);
              form.setValue(`${path}.tax_rate`, plain(product.gst_rate));
            }} />
        </div>
        <div className="lg:col-span-2">
          <TextField control={control} name={`${path}.quantity`} label="Quantity" inputMode="decimal" />
        </div>
        <div className="lg:col-span-2">
          <ComboboxField control={control} name={`${path}.unit_id`} label="Unit"
            source={[company.id, "units"]} load={(q) => unitOptions(company.id, q)}
            selected={line.unit_id ? { value: line.unit_id, label: line.unit_code } : null}
            onPick={(option) => form.setValue(`${path}.unit_code`, option?.label ?? "")} />
        </div>
        <div className="lg:col-span-2">
          <TextField control={control} name={`${path}.est_unit_price`} label="Price per unit" inputMode="decimal" />
        </div>
        <div className="lg:col-span-2">
          <TextField control={control} name={`${path}.tax_rate`} label="GST %" inputMode="decimal" />
        </div>
        <div className="col-span-2 lg:col-span-6">
          <TextField control={control} name={`${path}.description`} label="Description" optional />
        </div>
        <div className="col-span-2 lg:col-span-6">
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
    quantity: line.quantity, price: line.est_unit_price, rate: line.tax_rate,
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
