"use client";

/** Goods issue notes and stock adjustments. They differ in a few words and fields. */
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

import { DataTable, Table } from "@/components/data-table";
import { ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { ComboboxField, TextAreaField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { departmentOptions } from "@/modules/departments/api";
import { useDepartment } from "@/modules/departments/hooks";
import { createOnce } from "@/modules/documents/actions";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { STOCK_STATUSES, statusWords } from "@/modules/documents/wording";
import type { Voucher, VoucherRecord } from "@/modules/inventory/api";
import { adjustmentHooks, issueHooks } from "@/modules/inventory/hooks";
import {
  adjustmentBody, adjustmentSchema, issueBody, issueSchema, newLine, voucherForm,
  type VoucherInput, type VoucherValues,
} from "@/modules/inventory/schemas";
import { formatDay } from "@/utils/format";
import { newKey } from "@/utils/new-key";

import { ProductLine, StoreField } from "./forms";
import {
  EditPage, WithRecord, lineColumns, numberColumn, statusColumn, useActions,
} from "./parts";

export type VoucherKind = "issue" | "adjustment";

const KINDS = {
  issue: {
    hooks: issueHooks, path: "/goods-issues", rights: "goods_issues", title: "Goods issues (GIN)",
    add: "Add goods issue", search: "Search number or receiver",
    empty: "Write one when material leaves the store for a team or a person.",
    newHint: "It is saved as a draft. Stock changes when you hand out the goods.",
    looks: {
      confirm: {
        title: "Hand out these goods?", submit: "Issue goods", done: "Goods issued.",
        text: "They are taken out of stock. To correct it later, cancel this note.",
      },
      cancel: {
        title: "Cancel this goods issue?", submit: "Cancel goods issue", done: "Goods issue cancelled.",
        text: "If the goods were handed out, they go back into stock.", reason: "Reason", danger: true,
      },
    },
  },
  adjustment: {
    hooks: adjustmentHooks, path: "/stock-adjustments", rights: "stock_adjustments",
    title: "Stock adjustments", add: "Add adjustment", search: "Search number or reason",
    empty: "Use them for opening stock, and for corrections after counting.",
    newHint: "For opening stock and corrections. Use a minus to take stock away.",
    looks: {
      confirm: {
        title: "Change the stock?", submit: "Confirm", done: "Stock changed.",
        text: "To correct it later, cancel this adjustment.",
      },
      cancel: {
        title: "Cancel this adjustment?", submit: "Cancel adjustment", done: "Adjustment cancelled.",
        text: "Its change in stock is undone.", reason: "Reason", danger: true,
      },
    },
  },
} as const;

export function VoucherList({ kind }: { kind: VoucherKind }) {
  const look = KINDS[kind];
  const { access } = useCompany();
  const params = useListParams(["state", "project"] as const);
  const { page, page_size, q } = params.query;
  const state = oneOf(STOCK_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const filter = useMemo(() => ({
    page, page_size, q, ...(state && { status: state }), ...(project && { project_id: project }),
  }), [page, page_size, q, state, project]);
  return (
    <>
      <PageHeader title={look.title} actions={access.canAnywhere(`${look.rights}.create`) && (
        <ButtonLink href={`${look.path}/new`} look="primary">{look.add}</ButtonLink>
      )} />
      <DataTable query={look.hooks.useList(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project)} searchLabel={look.search} caption={look.title}
        rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Status" all="All statuses" value={state}
            options={STOCK_STATUSES.map((value) => ({ value, label: statusWords(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
        </>}
        empty={<EmptyState title="Nothing here yet">{look.empty}</EmptyState>}
        columns={[
          numberColumn<Voucher>("Number", (row) => row.issued_to ?? row.purpose),
          {
            header: "Store", wide: true, cell: (row) => (
              <>{row.location.name}
                <span className="block text-sm text-muted">{row.document.project.name}</span></>
            ),
          },
          { header: "Date", wide: true, cell: (row) => formatDay(row.voucher_date) },
          statusColumn(),
        ]} />
    </>
  );
}

export const VoucherDetail = ({ kind, voucherId }: { kind: VoucherKind; voucherId: string }) => (
  <WithRecord query={KINDS[kind].hooks.useOne(voucherId)}>
    {(voucher) => <Detail kind={kind} voucher={voucher} />}
  </WithRecord>
);

function Detail({ kind, voucher }: { kind: VoucherKind; voucher: VoucherRecord }) {
  const act = KINDS[kind].hooks.useAct(voucher.document.id);
  const actions = useActions(voucher.document, act.mutateAsync, KINDS[kind].looks);
  return (
    <>
      <DocumentPage document={voucher.document} actions={<>{actions.buttons}{actions.menu}</>}
        details={[
          ["Store", voucher.location.name], ["Date", formatDay(voucher.voucher_date)],
          ["Given to", voucher.issued_to],
          [kind === "issue" ? "Purpose" : "Reason", voucher.purpose],
          ["Remarks", voucher.remarks],
        ]}>
        <Section title="Items">
          <Table caption="Items" rows={voucher.items} rowKey={(item) => item.id} columns={lineColumns()} />
        </Section>
      </DocumentPage>
      {actions.dialog}
    </>
  );
}

export const NewVoucher = ({ kind }: { kind: VoucherKind }) => (
  <>
    <PageHeader title={KINDS[kind].add} description={KINDS[kind].newHint} />
    <VoucherForm kind={kind} />
  </>
);

export const EditVoucher = ({ kind, voucherId }: { kind: VoucherKind; voucherId: string }) => (
  <EditPage query={KINDS[kind].hooks.useOne(voucherId)}
    reload={KINDS[kind].hooks.useReload(voucherId)}>
    {(voucher, onReload) => <VoucherForm kind={kind} voucher={voucher} onReload={onReload} />}
  </EditPage>
);

function VoucherForm({ kind, voucher, onReload }: {
  kind: VoucherKind; voucher?: VoucherRecord & { row_version: number };
  onReload?: () => Promise<void>;
}) {
  const { company } = useCompany();
  const look = KINDS[kind];
  const isIssue = kind === "issue";
  const router = useRouter();
  const toast = useToast();
  const id = voucher?.document.id ?? "";
  const calls = {
    issue: { create: issueHooks.useCreate(), update: issueHooks.useUpdate(id) },
    adjustment: { create: adjustmentHooks.useCreate(), update: adjustmentHooks.useUpdate(id) },
  };
  const [key] = useState(newKey);
  const form = useForm<VoucherInput, unknown, VoucherValues>({
    resolver: zodResolver(isIssue ? issueSchema : adjustmentSchema),
    defaultValues: voucherForm(voucher),
  });
  const { control } = form;
  const items = useFieldArray({ control, name: "items" });
  const department = useDepartment(voucher?.document.department_id ?? null).data;
  const error = form.formState.errors.items;

  function send(values: VoucherValues): Promise<VoucherRecord> {
    const version = voucher && { row_version: voucher.row_version };
    if (isIssue) {
      const body = issueBody(values);
      return version ? calls.issue.update.mutateAsync({ ...body, ...version })
        : createOnce(() => calls.issue.create.mutateAsync({ key, body }));
    }
    const body = adjustmentBody(values);
    return version ? calls.adjustment.update.mutateAsync({ ...body, ...version })
      : createOnce(() => calls.adjustment.create.mutateAsync({ key, body }));
  }

  return (
    <Form form={form} submit={voucher ? "Save" : "Save draft"} onReload={onReload}
      onCancel={() => router.push(voucher ? `${look.path}/${id}` : look.path)}
      onSubmit={async (values) => {
        const saved = await send(values);
        toast.done(`${saved.document.doc_number} was saved.`);
        router.push(`${look.path}/${saved.document.id}`);
      }}>
      <Section>
        <div className="grid gap-4 sm:grid-cols-2">
          <StoreField control={control} name="location_id" label="Store" selected={voucher?.location}
            may={`${look.rights}.create`} />
          {isIssue && (
            <>
              <TextField control={control} name="issued_to" label="Given to" placeholder="Name or team" />
              <ComboboxField control={control} name="department_id" label="Department" optional
                source={[company.id, "departments"]} load={(q) => departmentOptions(company.id, q)}
                selected={department && { value: department.id, label: department.name }} />
            </>
          )}
          <TextField control={control} name="purpose" label={isIssue ? "Purpose" : "Reason"}
            optional={isIssue} placeholder={isIssue ? "Roof slab, block B" : "Opening stock"} />
        </div>
        <div className="mt-4">
          <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
        </div>
      </Section>
      <Section title="Items">
        {(error?.message ?? error?.root?.message) && (
          <p role="alert" className="mb-3 font-medium text-danger">{error?.message ?? error?.root?.message}</p>
        )}
        <ol className="divide-y divide-line">
          {items.fields.map((field, index) => (
            <ProductLine key={field.id} form={form} index={index} onRemove={() => items.remove(index)}
              quantityHint={isIssue ? undefined : "-5 takes 5 away."} />
          ))}
        </ol>
        <div className="pt-3"><Button onClick={() => items.append(newLine())}>Add item</Button></div>
      </Section>
    </Form>
  );
}
