"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { ComboboxField, TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { plain } from "@/lib/decimal";
import { categoryOptions, unitOptions, type Product } from "@/modules/products/api";
import { useCreateProduct, useReloadProduct, useUpdateProduct } from "@/modules/products/hooks";
import { productSchema } from "@/modules/products/schemas";

export function CreateProductDialog({ onClose }: { onClose: () => void }) {
  return <Dialog wide title="Add product" onClose={onClose}><ProductForm onClose={onClose} /></Dialog>;
}

export function EditProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const reload = useReloadProduct(product.id);
  return (
    <Dialog wide title={`Edit ${product.code}`} onClose={onClose}>
      <EditingVersion record={product} reload={reload}>
        {(version, onReload) => (
          <ProductForm product={version} onReload={onReload} onClose={onClose} />
        )}
      </EditingVersion>
    </Dialog>
  );
}

function ProductForm({ product, onReload, onClose }: {
  product?: Product; onReload?: () => Promise<void>; onClose: () => void;
}) {
  const { company } = useCompany();
  const toast = useToast();
  const create = useCreateProduct();
  const update = useUpdateProduct(product?.id ?? "");
  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      code: product?.code ?? "", name: product?.name ?? "",
      category_id: product?.category_id ?? "", unit_id: product?.unit_id ?? "",
      gst_rate: product ? plain(product.gst_rate) : "", hsn_code: product?.hsn_code ?? "",
      description: product?.description ?? "", specifications: product?.specifications ?? "",
    },
  });
  const { control } = form;
  return (
    <Form form={form} submit={product ? "Save" : "Add product"} onCancel={onClose}
      onReload={onReload} codes={{ CODE_IN_USE: "code" }}
      onSubmit={async ({ code, ...values }) => {
        if (product) await update.mutateAsync({ ...values, row_version: product.row_version });
        else await create.mutateAsync({ code, ...values });
        toast.done(product ? "Product saved." : `${values.name} was added.`);
        onClose();
      }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {!product && (
          <TextField control={control} name="code" label="Code" autoFocus
            hint="Cannot be changed later." />
        )}
        <TextField control={control} name="name" label="Name" autoFocus={Boolean(product)} />
        <ComboboxField control={control} name="category_id" label="Category"
          source={[company.id, "categories"]} load={(q) => categoryOptions(company.id, q)}
          selected={product && { value: product.category_id, label: product.category_name }} />
        <ComboboxField control={control} name="unit_id" label="Unit"
          source={[company.id, "units"]} load={(q) => unitOptions(company.id, q)}
          selected={product && { value: product.unit_id, label: product.unit_code }} />
        <TextField control={control} name="gst_rate" label="GST %" inputMode="decimal" />
        <TextField control={control} name="hsn_code" label="HSN or SAC code" optional
          inputMode="numeric" hint="4, 6 or 8 digits." />
      </div>
      <TextAreaField control={control} name="description" label="Description" optional rows={2} />
      <TextAreaField control={control} name="specifications" label="Specifications" optional />
    </Form>
  );
}
