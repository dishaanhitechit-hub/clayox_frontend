"use client";

/** Categories and units: two short lists that are kept in the same way. */
import { zodResolver } from "@hookform/resolvers/zod";
import type { UseQueryResult } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { DataTable, type ListParams } from "@/components/data-table";
import { CheckboxField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import type { Category, Unit } from "@/modules/products/api";
import {
  useCategories, useSaveCategory, useSaveUnit, useUnits,
} from "@/modules/products/hooks";
import { categorySchema, unitSchema } from "@/modules/products/schemas";
import type { Page } from "@/types/common";

import { ProductTabs } from "./product-tabs";

export function CategoryList() {
  const params = useListParams();
  const query = useCategories(params.query);
  return (
    <GroupList<Category> title="Categories" singular="category" hint="Such as Building material or Tools."
      query={query} params={params}
      form={(category, onClose, onOutdated) => (
        <CategoryForm category={category} onClose={onClose} onOutdated={onOutdated} />
      )} />
  );
}

export function UnitList() {
  const params = useListParams();
  const query = useUnits(params.query);
  return (
    <GroupList<Unit> title="Units" singular="unit" hint="Such as BAG for bags or KG for kilograms."
      query={query} params={params} code={(unit) => unit.code}
      form={(unit, onClose, onOutdated) => (
        <UnitForm unit={unit} onClose={onClose} onOutdated={onOutdated} />
      )} />
  );
}

interface FormProps { onClose: () => void; onOutdated: () => Promise<unknown> }

function GroupList<T extends { id: string; name: string; is_active: boolean; row_version: number }>({
  title, singular, hint, query, params, code, form,
}: {
  title: string; singular: string; hint: string;
  query: UseQueryResult<Page<T>>;
  params: ListParams;
  code?: (row: T) => string;
  form: (row: T | undefined, onClose: () => void, onOutdated: () => Promise<unknown>) => React.ReactNode;
}) {
  const { access } = useCompany();
  const [open, setOpen] = useState<{ row?: T } | null>(null);
  const mayEdit = access.can("products.configure");
  const close = () => setOpen(null);
  return (
    <>
      <PageHeader title={title} description={hint}
        actions={mayEdit && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setOpen({})}>Add {singular}</Button>
        )} />
      <ProductTabs />
      <DataTable query={query} params={params} searchLabel={`Search ${title.toLowerCase()}`}
        caption={title} rowKey={(row) => row.id}
        empty={<EmptyState title={`No ${title.toLowerCase()} yet`}>{hint}</EmptyState>}
        columns={[
          {
            header: "Name", cell: (row) => (
              <>
                <span className="font-semibold">{code?.(row) ?? row.name}</span>
                {code && <span className="block text-sm text-muted">{row.name}</span>}
              </>
            ),
          },
          { header: "Status", cell: (row) => <StatusBadge active={row.is_active} /> },
          ...(mayEdit ? [{
            header: "Action", align: "right" as const, cell: (row: T) => (
              <Button look="quiet" aria-label={`Edit ${row.name}`}
                onClick={() => setOpen({ row })}>Edit</Button>
            ),
          }] : []),
        ]} />
      {open && (
        <Dialog title={open.row ? `Edit ${singular}` : `Add ${singular}`} onClose={close}>
          {/* There is no request for one row, so "Reload" loads the list and closes. */}
          {form(open.row, close, async () => { await query.refetch(); close(); })}
        </Dialog>
      )}
    </>
  );
}

const ACTIVE_HINT = "If it is not active, it stays on existing products but cannot be chosen.";

function CategoryForm({ category, onClose, onOutdated }: FormProps & { category?: Category }) {
  const save = useSaveCategory();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: category?.name ?? "", is_active: category?.is_active ?? true },
  });
  return (
    <Form form={form} submit={category ? "Save" : "Add category"} onCancel={onClose}
      onReload={onOutdated} codes={{ NAME_IN_USE: "name" }}
      onSubmit={async (values) => {
        await save.mutateAsync({ category, ...values });
        toast.done("Category saved.");
        onClose();
      }}>
      <TextField control={form.control} name="name" label="Name" autoFocus />
      {category && (
        <CheckboxField control={form.control} name="is_active" label="Active" hint={ACTIVE_HINT} />
      )}
    </Form>
  );
}

function UnitForm({ unit, onClose, onOutdated }: FormProps & { unit?: Unit }) {
  const save = useSaveUnit();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(unitSchema),
    defaultValues: {
      code: unit?.code ?? "", name: unit?.name ?? "", is_active: unit?.is_active ?? true,
    },
  });
  return (
    <Form form={form} submit={unit ? "Save" : "Add unit"} onCancel={onClose} onReload={onOutdated}
      codes={{ CODE_IN_USE: "code" }}
      onSubmit={async (values) => {
        await save.mutateAsync({ unit, ...values });
        toast.done("Unit saved.");
        onClose();
      }}>
      {!unit && (
        <TextField control={form.control} name="code" label="Code" autoFocus
          hint="Shown behind quantities. Cannot be changed later." />
      )}
      <TextField control={form.control} name="name" label="Name" autoFocus={Boolean(unit)} />
      {unit && (
        <CheckboxField control={form.control} name="is_active" label="Active" hint={ACTIVE_HINT} />
      )}
    </Form>
  );
}
