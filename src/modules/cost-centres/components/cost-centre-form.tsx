"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { ComboboxField, TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import type { CostCentre } from "@/modules/cost-centres/api";
import {
  useCreateCostCentre, useReloadCostCentre, useUpdateCostCentre,
} from "@/modules/cost-centres/hooks";
import { costCentreSchema } from "@/modules/cost-centres/schemas";
import { projectOptions } from "@/modules/projects/api";

export function CreateCostCentreDialog({ onClose }: { onClose: () => void }) {
  return <Dialog title="Add CC code" onClose={onClose}><CostCentreForm onClose={onClose} /></Dialog>;
}

export function EditCostCentreDialog({ costCentre, onClose }: {
  costCentre: CostCentre; onClose: () => void;
}) {
  const reload = useReloadCostCentre(costCentre.id);
  return (
    <Dialog title={`Edit ${costCentre.code}`} onClose={onClose}>
      <EditingVersion record={costCentre} reload={reload}>
        {(version, onReload) => (
          <CostCentreForm costCentre={version} onReload={onReload} onClose={onClose} />
        )}
      </EditingVersion>
    </Dialog>
  );
}

function CostCentreForm({ costCentre, onReload, onClose }: {
  costCentre?: CostCentre; onReload?: () => Promise<void>; onClose: () => void;
}) {
  const { company, access } = useCompany();
  const toast = useToast();
  const create = useCreateCostCentre();
  const update = useUpdateCostCentre(costCentre?.id ?? "");
  const form = useForm({
    resolver: zodResolver(costCentreSchema),
    defaultValues: {
      code: costCentre?.code ?? "", name: costCentre?.name ?? "",
      project_id: costCentre?.project_id ?? null, budget: costCentre?.budget ?? "",
      description: costCentre?.description ?? "",
    },
  });
  const { control } = form;
  const everywhere = access.can("cost_centres.create");
  // Without this right the budget is not shown, and the API keeps the old one.
  const seesBudget = !costCentre || access.can("cost_centres.view")
    || (costCentre.project_id !== null
      && access.canInProject("cost_centres.view", costCentre.project_id));
  return (
    <Form form={form} submit={costCentre ? "Save" : "Add CC code"} onCancel={onClose}
      onReload={onReload} codes={{ CODE_IN_USE: "code" }}
      onSubmit={async ({ code, project_id, ...values }) => {
        if (costCentre) {
          await update.mutateAsync({ ...values, row_version: costCentre.row_version });
        } else {
          await create.mutateAsync({ code, project_id, ...values });
        }
        toast.done(costCentre ? "CC code saved." : `${code} was added.`);
        onClose();
      }}>
      {!costCentre && (
        <TextField control={control} name="code" label="Code" autoFocus
          hint="Cannot be changed later." />
      )}
      <TextField control={control} name="name" label="Name" autoFocus={Boolean(costCentre)} />
      {!costCentre && (
        <ComboboxField control={control} name="project_id" label="Project" optional={everywhere}
          placeholder={everywhere ? "Every project" : undefined}
          hint={everywhere ? "Leave empty if every project can use it. Cannot be changed later."
            : "Cannot be changed later."}
          source={[company.id, "projects", "cc"]}
          load={async (q) => (await projectOptions(company.id, q))
            .filter(({ value }) => access.canInProject("cost_centres.create", value))} />
      )}
      {seesBudget && (
        <TextField control={control} name="budget" label="Budget" optional inputMode="decimal" />
      )}
      <TextAreaField control={control} name="description" label="Description" optional rows={2} />
    </Form>
  );
}
