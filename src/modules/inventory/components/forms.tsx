"use client";

/** Parts of the forms for stock documents. */
import { useState } from "react";
import { useWatch, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { ComboboxField, TextField } from "@/components/form/fields";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useCompany } from "@/contexts/company-context";
import { plain } from "@/lib/decimal";
import {
  driverOptions, storeOptions, transporterOptions, vehicleOptions, type StoreOption,
  type StoreRef, type Truck, type VehicleOption,
} from "@/modules/inventory/api";
import { productOptions, unitOptions, type ProductOption } from "@/modules/products/api";

import { DriverForm, VehicleForm } from "./lists";
import { RowHeader } from "./parts";

// The fields have the same names in every form that uses these parts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyForm = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyControl<T extends FieldValues> = Control<T, any, any>;

export function StoreField<T extends FieldValues>({ control, name, label, may, selected, disabled }: {
  control: AnyControl<T>; name: FieldPath<T>; label: string;
  /** The right that is needed in the store's project. None: any store. */
  may?: string; selected?: StoreRef | null; disabled?: boolean;
}) {
  const { company, access } = useCompany();
  return (
    <ComboboxField control={control} name={name} label={label} disabled={disabled}
      source={[company.id, "stores", may]}
      load={async (q) => (await storeOptions(company.id, q)).filter(({ store }: StoreOption) =>
        !may || (store && access.canInProject(may, store.project.id)))}
      selected={selected && { value: selected.id, label: selected.name }} />
  );
}

/** Truck, driver and weighbridge. New ones can be added on the spot. */
export function TruckFields({ form, row }: { form: AnyForm; row?: Truck }) {
  const { company, access } = useCompany();
  const { control } = form;
  const [adding, setAdding] = useState<"truck" | "driver" | null>(null);
  const [added, setAdded] = useState<Record<string, { value: string; label: string }>>({});
  const close = () => setAdding(null);
  const choose = (name: string, value: string, label: string) => {
    setAdded((known) => ({ ...known, [name]: { value, label } }));
    form.setValue(name, value, { shouldValidate: true });
  };
  const option = (ref?: { id: string } | null, label?: string) =>
    (ref ? { value: ref.id, label: label ?? "" } : null);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ComboboxField control={control} name="vehicle_id" label="Truck"
          source={[company.id, "vehicles"]} load={(q) => vehicleOptions(company.id, q)}
          selected={added.vehicle_id ?? option(row?.vehicle, row?.vehicle.number)}
          onPick={(picked) => {
            const truck = (picked as VehicleOption | null)?.vehicle;
            if (!truck) return;
            form.setValue("transporter_id", truck.transporter?.id ?? null);
            if (truck.transporter) {
              choose("transporter_id", truck.transporter.id, truck.transporter.name);
            }
            // The known empty weight, until the truck is weighed.
            if (truck.tare_kg && !form.getValues("tare_kg")) {
              form.setValue("tare_kg", plain(truck.tare_kg));
            }
          }} />
        <ComboboxField control={control} name="driver_id" label="Driver" optional
          source={[company.id, "drivers"]} load={(q) => driverOptions(company.id, q)}
          selected={added.driver_id ?? option(row?.driver, row?.driver?.name)} />
        <ComboboxField control={control} name="transporter_id" label="Transporter" optional
          source={[company.id, "transporters"]} load={(q) => transporterOptions(company.id, q)}
          selected={added.transporter_id ?? option(row?.transporter, row?.transporter?.name)} />
        <TextField control={control} name="gross_kg" label="Loaded truck (kg)" optional inputMode="decimal" />
        <TextField control={control} name="tare_kg" label="Empty truck (kg)" optional inputMode="decimal" />
      </div>
      {access.can("transport.create") && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => setAdding("truck")}>Add new truck</Button>
          <Button onClick={() => setAdding("driver")}>Add new driver</Button>
        </div>
      )}
      {adding === "truck" && (
        <Dialog wide title="Add truck" onClose={close}>
          <VehicleForm onClose={close}
            onSaved={(truck) => choose("vehicle_id", truck.id, truck.number)} />
        </Dialog>
      )}
      {adding === "driver" && (
        <Dialog title="Add driver" onClose={close}>
          <DriverForm onClose={close}
            onSaved={(driver) => choose("driver_id", driver.id, driver.name)} />
        </Dialog>
      )}
    </>
  );
}

/** Units that are weights themselves, see the API: their kilograms are worked out. */
const WEIGHTS = ["KG", "KGS", "QTL", "QUINTAL", "MT", "TON", "TONNE", "TONNES"];

/** needed: a truck's load always has a weight. In a store it may be left out. */
export function weightLook(unit: string, needed: boolean) {
  const known = WEIGHTS.includes(unit.toUpperCase());
  return { optional: known || !needed, hint: known ? "Worked out if left empty." : undefined };
}

/** One product line: product, unit, quantity, weight. */
export function ProductLine({ form, index, onRemove, fixed, quantityHint, weightNeeded = false }: {
  form: AnyForm; index: number; onRemove?: () => void; weightNeeded?: boolean;
  /** Product and unit come from an order. */
  fixed?: boolean; quantityHint?: string;
}) {
  const { company } = useCompany();
  const { control } = form;
  const path = `items.${index}`;
  const line = useWatch({ control, name: path }) as {
    product_id: string; unit_id: string; shown: { product: string; unit: string };
  } | undefined;
  if (!line) return null; // for a moment, while the line is being removed
  const set = (name: string, value: unknown) =>
    form.setValue(`${path}.${name}`, value);
  return (
    <li className="py-4 first:pt-0">
      <RowHeader title={fixed ? line.shown.product : `Line ${index + 1}`} onRemove={onRemove} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
        {!fixed && (
          <>
            <div className="col-span-2 lg:col-span-5">
              <ComboboxField control={control} name={`${path}.product_id`} label="Product"
                source={[company.id, "products"]} load={(q) => productOptions(company.id, q)}
                selected={{ value: line.product_id, label: line.shown.product }}
                onPick={(option) => {
                  const product = (option as ProductOption | null)?.product;
                  if (!product) return;
                  set("shown", { product: product.name, unit: product.unit_code });
                  set("unit_id", product.unit_id);
                }} />
            </div>
            <div className="lg:col-span-2">
              <ComboboxField control={control} name={`${path}.unit_id`} label="Unit"
                source={[company.id, "units"]} load={(q) => unitOptions(company.id, q)}
                selected={line.unit_id ? { value: line.unit_id, label: line.shown.unit } : null}
                onPick={(option) => set("shown.unit", option?.label ?? "")} />
            </div>
          </>
        )}
        <div className="lg:col-span-2">
          <TextField control={control} name={`${path}.quantity`} inputMode="decimal"
            label={fixed ? `Quantity (${line.shown.unit})` : "Quantity"} hint={quantityHint} />
        </div>
        <div className="col-span-2 lg:col-span-3">
          <TextField control={control} name={`${path}.weight_kg`} label="Weight (kg)"
            inputMode="decimal" {...weightLook(line.shown.unit, weightNeeded)} />
        </div>
      </div>
    </li>
  );
}
