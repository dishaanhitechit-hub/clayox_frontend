"use client";

/** Customers, stores, trucks, drivers and transporters: lists that are kept in one way. */
import { zodResolver } from "@hookform/resolvers/zod";
import type { UseQueryResult } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { DataTable, type Column } from "@/components/data-table";
import {
  CheckboxField, ComboboxField, SelectField, TextAreaField, TextField,
} from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { plain } from "@/lib/decimal";
import { stateOptions } from "@/lib/gst-states";
import {
  transporterOptions, type Customer, type Driver, type Store, type Transporter, type Vehicle,
} from "@/modules/inventory/api";
import {
  useCustomers, useDrivers, useSaveCustomer, useSaveDriver, useSaveStore, useSaveTransporter,
  useSaveVehicle, useSetCustomerActive, useStores, useTransporters, useVehicles,
} from "@/modules/inventory/hooks";
import {
  customerSchema, driverSchema, storeSchema, transporterSchema, vehicleSchema,
} from "@/modules/inventory/schemas";
import { projectOptions } from "@/modules/projects/api";
import type { ListQuery, Page } from "@/types/common";

import { kg } from "./parts";

interface FormProps<T> { row?: T; onClose: () => void; onSaved?: (row: T) => void; onOutdated?: () => Promise<unknown> }
type Row = { id: string; is_active: boolean };

function EditableList<T extends Row>({
  title, singular, hint, search, tabs, rights, useRows, columns, name, FormFor,
}: {
  title: string; singular: string; hint: string; search: string; tabs?: ReactNode;
  rights: string; useRows: (query: ListQuery) => UseQueryResult<Page<T>>;
  columns: Column<T>[]; name: (row: T) => string;
  FormFor: (props: FormProps<T>) => ReactNode;
}) {
  const { access } = useCompany();
  const params = useListParams();
  const query = useRows(params.query);
  const [open, setOpen] = useState<{ row?: T } | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <PageHeader title={title} description={hint} actions={access.can(`${rights}.create`) && (
        <Button look="primary" onClick={() => setOpen({})}>Add {singular}</Button>
      )} />
      {tabs}
      <DataTable query={query} params={params} searchLabel={search} caption={title}
        rowKey={(row) => row.id}
        empty={<EmptyState title={`No ${title.toLowerCase()} yet`}>{hint}</EmptyState>}
        columns={[
          ...columns,
          { header: "Status", cell: (row) => <StatusBadge active={row.is_active} /> },
          ...(access.can(`${rights}.edit`) ? [{
            header: "Action", align: "right" as const, cell: (row: T) => (
              <Button look="quiet" aria-label={`Edit ${name(row)}`}
                onClick={() => setOpen({ row })}>Edit</Button>
            ),
          }] : []),
        ]} />
      {open && (
        <Dialog wide title={open.row ? `Edit ${name(open.row)}` : `Add ${singular}`} onClose={close}>
          {/* There is no request for one row, so "Reload" loads the list and closes. */}
          <FormFor row={open.row} onClose={close}
            onOutdated={async () => { await query.refetch(); close(); }} />
        </Dialog>
      )}
    </>
  );
}

const two = (first: string, second: string | null) => (
  <>
    <span className="font-medium break-words">{first}</span>
    {second && <span className="block text-sm break-words text-muted">{second}</span>}
  </>
);
const ACTIVE_HINT = "If not active, it stays on existing documents but cannot be chosen.";

// ---- customers

const STATES = stateOptions("From the GSTIN");

export const CustomerList = () => (
  <EditableList<Customer> title="Customers" singular="customer" search="Search customers"
    hint="Who you send goods to." rights="customers" useRows={useCustomers}
    name={(row) => row.name} FormFor={CustomerForm} columns={[
      { header: "Customer", cell: (row) => two(row.name, row.code) },
      { header: "GSTIN", wide: true, cell: (row) => row.gstin ?? "—" },
      { header: "Contact", wide: true, cell: (row) => row.contact_person ?? row.phone ?? "—" },
    ]} />
);

function CustomerForm({ row, onClose, onOutdated }: FormProps<Customer>) {
  const save = useSaveCustomer();
  const setActive = useSetCustomerActive();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(customerSchema), defaultValues: {
      code: row?.code ?? "", name: row?.name ?? "", gstin: row?.gstin ?? "",
      state_code: row?.state_code ?? "", address: row?.address ?? "",
      contact_person: row?.contact_person ?? "", email: row?.email ?? "", phone: row?.phone ?? "",
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={row ? "Save" : "Add customer"} onCancel={onClose}
      onReload={onOutdated} codes={{ CODE_IN_USE: "code", GSTIN_IN_USE: "gstin" }}
      onSubmit={async (values) => {
        await save.mutateAsync({ customer: row, ...values });
        toast.done("Customer saved.");
        onClose();
      }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {!row && <TextField control={control} name="code" label="Code" autoFocus hint="Cannot be changed later." />}
        <TextField control={control} name="name" label="Name" autoFocus={Boolean(row)} />
        <TextField control={control} name="gstin" label="GSTIN" optional hint="The state is taken from it." />
        <SelectField control={control} name="state_code" label="GST state" options={STATES} />
        <TextField control={control} name="contact_person" label="Contact person" optional />
        <TextField control={control} name="phone" label="Phone" optional inputMode="tel" />
        <TextField control={control} name="email" label="Email" type="email" optional />
      </div>
      <TextAreaField control={control} name="address" label="Address" optional />
      {row && (
        <Button look="quiet" busy={setActive.isPending} onClick={async () => {
          await setActive.mutateAsync({ customerId: row.id, active: !row.is_active })
            .then(() => { toast.done("Customer saved."); onClose(); })
            .catch((error: unknown) => toast.failed(error));
        }}>{row.is_active ? "Deactivate this customer" : "Activate this customer"}</Button>
      )}
    </Form>
  );
}

// ---- stores

export const StoreList = () => (
  <EditableList<Store> title="Stores" singular="store" search="Search stores"
    hint="Stores, yards and plants. Each belongs to one project." rights="stock_locations"
    useRows={useStores} name={(row) => row.name} FormFor={StoreForm} columns={[
      { header: "Store", cell: (row) => two(row.name, row.code) },
      { header: "Project", cell: (row) => row.project.name },
      { header: "Address", wide: true, cell: (row) => row.address ?? "—" },
    ]} />
);

function StoreForm({ row, onClose, onOutdated }: FormProps<Store>) {
  const { company } = useCompany();
  const save = useSaveStore();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(storeSchema), defaultValues: {
      code: row?.code ?? "", project_id: row?.project.id ?? "", name: row?.name ?? "",
      address: row?.address ?? "", is_active: row?.is_active ?? true,
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={row ? "Save" : "Add store"} onCancel={onClose}
      onReload={onOutdated} codes={{ CODE_IN_USE: "code" }}
      onSubmit={async (values) => {
        await save.mutateAsync({ store: row, ...values });
        toast.done("Store saved.");
        onClose();
      }}>
      {!row && (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="code" label="Code" autoFocus hint="Cannot be changed later." />
          <ComboboxField control={control} name="project_id" label="Project"
            hint="Cannot be changed later." source={[company.id, "projects"]}
            load={(q) => projectOptions(company.id, q)} />
        </div>
      )}
      <TextField control={control} name="name" label="Name" autoFocus={Boolean(row)} />
      <TextAreaField control={control} name="address" label="Address" optional rows={2} />
      {row && <CheckboxField control={control} name="is_active" label="Active" hint={ACTIVE_HINT} />}
    </Form>
  );
}

// ---- trucks, drivers, transporters

const TransportTabs = () => (
  <Tabs label="Trucks and drivers" items={[
    { href: "/transport", label: "Trucks" }, { href: "/transport/drivers", label: "Drivers" },
    { href: "/transport/transporters", label: "Transporters" },
  ]} />
);

export const VehicleList = () => (
  <EditableList<Vehicle> title="Trucks" singular="truck" search="Search truck number"
    hint="Trucks that bring or take goods." tabs={<TransportTabs />} rights="transport"
    useRows={useVehicles} name={(row) => row.number} FormFor={VehicleForm} columns={[
      { header: "Truck", cell: (row) => two(row.number, row.kind) },
      { header: "Transporter", wide: true, cell: (row) => row.transporter?.name ?? "—" },
      { header: "Capacity", wide: true, align: "right", cell: (row) => kg(row.capacity_kg) },
      { header: "Empty weight", wide: true, align: "right", cell: (row) => kg(row.tare_kg) },
    ]} />
);

export function VehicleForm({ row, onClose, onSaved, onOutdated }: FormProps<Vehicle>) {
  const { company } = useCompany();
  const save = useSaveVehicle();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(vehicleSchema), defaultValues: {
      number: row?.number ?? "", kind: row?.kind ?? "",
      transporter_id: row?.transporter?.id ?? null,
      capacity_kg: row?.capacity_kg ? plain(row.capacity_kg) : "",
      tare_kg: row?.tare_kg ? plain(row.tare_kg) : "", is_active: row?.is_active ?? true,
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={row ? "Save" : "Add truck"} onCancel={onClose} onReload={onOutdated}
      onSubmit={async (values) => {
        const saved = await save.mutateAsync({ row, ...values });
        toast.done("Truck saved.");
        onSaved?.(saved);
        onClose();
      }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="number" label="Truck number" autoFocus placeholder="WB23A1234" />
        <TextField control={control} name="kind" label="Type" optional placeholder="10-wheel tipper" />
        <ComboboxField control={control} name="transporter_id" label="Transporter" optional
          source={[company.id, "transporters"]} load={(q) => transporterOptions(company.id, q)}
          selected={row?.transporter && { value: row.transporter.id, label: row.transporter.name }} />
        <TextField control={control} name="capacity_kg" label="Capacity (kg)" optional inputMode="decimal" />
        <TextField control={control} name="tare_kg" label="Empty weight (kg)" optional inputMode="decimal" />
      </div>
      {row && <CheckboxField control={control} name="is_active" label="Active" hint={ACTIVE_HINT} />}
    </Form>
  );
}

export const DriverList = () => (
  <EditableList<Driver> title="Drivers" singular="driver" search="Search drivers"
    hint="Who drives the trucks." tabs={<TransportTabs />} rights="transport"
    useRows={useDrivers} name={(row) => row.name} FormFor={DriverForm} columns={[
      { header: "Driver", cell: (row) => two(row.name, row.phone) },
      { header: "Licence", wide: true, cell: (row) => row.licence_no ?? "—" },
    ]} />
);

export function DriverForm({ row, onClose, onSaved, onOutdated }: FormProps<Driver>) {
  const save = useSaveDriver();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(driverSchema), defaultValues: {
      name: row?.name ?? "", phone: row?.phone ?? "", licence_no: row?.licence_no ?? "",
      is_active: row?.is_active ?? true,
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={row ? "Save" : "Add driver"} onCancel={onClose} onReload={onOutdated}
      onSubmit={async (values) => {
        const saved = await save.mutateAsync({ row, ...values });
        toast.done("Driver saved.");
        onSaved?.(saved);
        onClose();
      }}>
      <TextField control={control} name="name" label="Name" autoFocus />
      <TextField control={control} name="phone" label="Phone" optional inputMode="tel" />
      <TextField control={control} name="licence_no" label="Licence number" optional />
      {row && <CheckboxField control={control} name="is_active" label="Active" hint={ACTIVE_HINT} />}
    </Form>
  );
}

export const TransporterList = () => (
  <EditableList<Transporter> title="Transporters" singular="transporter" search="Search transporters"
    hint="The firms that own the trucks." tabs={<TransportTabs />} rights="transport"
    useRows={useTransporters} name={(row) => row.name} FormFor={TransporterForm} columns={[
      { header: "Transporter", cell: (row) => two(row.name, row.phone) },
      { header: "GSTIN", wide: true, cell: (row) => row.gstin ?? "—" },
    ]} />
);

function TransporterForm({ row, onClose, onOutdated }: FormProps<Transporter>) {
  const save = useSaveTransporter();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(transporterSchema), defaultValues: {
      name: row?.name ?? "", phone: row?.phone ?? "", gstin: row?.gstin ?? "",
      is_active: row?.is_active ?? true,
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={row ? "Save" : "Add transporter"} onCancel={onClose}
      onReload={onOutdated}
      onSubmit={async (values) => {
        await save.mutateAsync({ row, ...values });
        toast.done("Transporter saved.");
        onClose();
      }}>
      <TextField control={control} name="name" label="Name" autoFocus />
      <TextField control={control} name="phone" label="Phone" optional inputMode="tel" />
      <TextField control={control} name="gstin" label="GSTIN" optional />
      {row && <CheckboxField control={control} name="is_active" label="Active" hint={ACTIVE_HINT} />}
    </Form>
  );
}
