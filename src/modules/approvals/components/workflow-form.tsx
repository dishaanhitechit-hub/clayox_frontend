"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type Control, type UseFormReturn } from "react-hook-form";

import { CheckboxField, ComboboxField, SelectField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Button } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { Alert, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { roleNameOptions, type WorkflowRecord } from "@/modules/approvals/api";
import {
  useCreateWorkflow, usePeople, useReloadWorkflow, useUpdateWorkflow, useWorkflow,
} from "@/modules/approvals/hooks";
import {
  needsRole, newApprover, newLevel, newRule, toBody, toForm, workflowSchema, type WorkflowInput,
  type WorkflowValues,
} from "@/modules/approvals/schemas";
import { APPROVER_TYPES } from "@/modules/approvals/wording";
import { departmentOptions } from "@/modules/departments/api";
import { useDepartment } from "@/modules/departments/hooks";
import { useDocumentTypes } from "@/modules/documents/hooks";
import { getProject, projectOptions } from "@/modules/projects/api";

type FormApi = UseFormReturn<WorkflowInput, unknown, WorkflowValues>;
type FormControl = Control<WorkflowInput, unknown, WorkflowValues>;

export function NewWorkflow() {
  return (
    <>
      <PageHeader title="Add workflow" description="It is saved as a draft and has no effect until you activate it." />
      <WorkflowForm />
    </>
  );
}

export function EditWorkflow({ workflowId }: { workflowId: string }) {
  const query = useWorkflow(workflowId);
  const reload = useReloadWorkflow(workflowId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return (
    <>
      <PageHeader title={`Edit ${query.data.name}`} />
      <EditingVersion record={query.data} reload={reload}>
        {(version, onReload) => <WorkflowForm workflow={version} onReload={onReload} />}
      </EditingVersion>
    </>
  );
}

function WorkflowForm({ workflow, onReload }: {
  workflow?: WorkflowRecord; onReload?: () => Promise<void>;
}) {
  const router = useRouter();
  const toast = useToast();
  const types = useDocumentTypes();
  const create = useCreateWorkflow();
  const update = useUpdateWorkflow(workflow?.id ?? "");
  const form = useForm<WorkflowInput, unknown, WorkflowValues>({
    resolver: zodResolver(workflowSchema), defaultValues: toForm(workflow),
  });
  const { control } = form;
  const rules = useFieldArray({ control, name: "rules" });
  const isDraft = !workflow || workflow.status === "DRAFT";
  return (
    <Form form={form} submit={isDraft ? "Save draft" : "Save as a new draft"} onReload={onReload}
      onCancel={() => router.push(workflow ? `/approval-setup/${workflow.id}` : "/approval-setup")}
      onSubmit={async (values) => {
        const { doc_type, ...body } = toBody(values);
        const saved = workflow
          ? await update.mutateAsync({ ...body, row_version: workflow.row_version })
          : await create.mutateAsync({ doc_type, ...body });
        toast.done(isDraft ? "Draft saved."
          : "Saved as a new draft. The current version works until you activate the new one.");
        router.push(`/approval-setup/${saved.id}`);
      }}>
      {!isDraft && (
        <Alert tone="info">
          This version was already in use, so it stays as it is. Your changes become a new draft.
        </Alert>
      )}
      <Section>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          {!workflow && (
            <SelectField control={control} name="doc_type" label="Type of document" options={[
              { value: "", label: "Choose…" },
              ...(types.data ?? []).map(({ code, label }) => ({ value: code, label })),
            ]} />
          )}
          <TextField control={control} name="name" label="Name" placeholder="Requisitions, whole company" />
          <ProjectField control={control} savedId={workflow?.project_id ?? null} />
          <DepartmentField control={control} savedId={workflow?.department_id ?? null} />
          <TextField control={control} name="effective_from" label="First day" optional type="date" />
          <TextField control={control} name="effective_to" label="Last day" optional type="date" />
          <SelectField control={control} name="minor_change_policy"
            label="When it is returned and sent again with only small changes" options={[
              { value: "RESTART", label: "Everyone approves again" },
              { value: "CARRY_FORWARD", label: "Levels that were approved stay approved" },
            ]} />
        </div>
      </Section>
      <p className="text-sm text-muted">
        The amount decides which steps are needed. An amount belongs to a band when it is above the
        first number and not more than the second. Leave the last band without a highest amount.
      </p>
      {rules.fields.map((field, index) => (
        <RuleFields key={field.id} form={form} index={index}
          onRemove={rules.fields.length > 1 ? () => rules.remove(index) : undefined} />
      ))}
      <Button icon={<Plus className="size-4" aria-hidden />}
        // The next band starts where the last one ends.
        onClick={() => rules.append(newRule(form.getValues("rules").at(-1)?.max_amount || ""))}>
        Add amount band
      </Button>
    </Form>
  );
}

function ProjectField({ control, savedId }: { control: FormControl; savedId: string | null }) {
  const { company } = useCompany();
  const saved = useCompanyQuery("projects", ["one", savedId], (id) => getProject(id, savedId!),
    { enabled: savedId !== null }).data;
  return (
    <ComboboxField control={control} name="project_id" label="Only for project" optional
      placeholder="All projects" source={[company.id, "projects"]}
      load={(q) => projectOptions(company.id, q)}
      selected={saved && { value: saved.id, label: saved.name }} />
  );
}

function DepartmentField({ control, savedId }: { control: FormControl; savedId: string | null }) {
  const { company } = useCompany();
  const saved = useDepartment(savedId).data;
  return (
    <ComboboxField control={control} name="department_id" label="Only for department" optional
      placeholder="All departments" source={[company.id, "departments"]}
      load={(q) => departmentOptions(company.id, q)}
      selected={saved && { value: saved.id, label: saved.name }} />
  );
}

function RuleFields({ form, index, onRemove }: {
  form: FormApi; index: number; onRemove?: () => void;
}) {
  const { control } = form;
  const levels = useFieldArray({ control, name: `rules.${index}.levels` });
  return (
    <Section title={`Amount band ${index + 1}`} actions={onRemove && (
      <Button look="quiet" onClick={onRemove}>Remove band {index + 1}</Button>
    )}>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name={`rules.${index}.min_amount`} label="Above" inputMode="decimal" />
          <TextField control={control} name={`rules.${index}.max_amount`} label="Up to" optional
            inputMode="decimal" placeholder="No limit" />
        </div>
        {levels.fields.map((field, level) => (
          <LevelFields key={field.id} form={form} rule={index} level={level}
            onRemove={levels.fields.length > 1 ? () => levels.remove(level) : undefined} />
        ))}
        <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => levels.append(newLevel())}>
          Add level
        </Button>
      </div>
    </Section>
  );
}

function LevelFields({ form, rule, level, onRemove }: {
  form: FormApi; rule: number; level: number; onRemove?: () => void;
}) {
  const { control } = form;
  const path = `rules.${rule}.levels.${level}` as const;
  const approvers = useFieldArray({ control, name: `${path}.approvers` });
  const completion = useWatch({ control, name: `${path}.completion` });
  return (
    <fieldset className="rounded-md border border-line p-4">
      <legend className="px-1 font-semibold">Level {level + 1}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name={`${path}.name`} label="Name" optional placeholder="Project Manager" />
        <TextField control={control} name={`${path}.sla_hours`} label="Due after hours" optional inputMode="numeric" />
        <SelectField control={control} name={`${path}.completion`} label="Who must approve" options={[
          { value: "ALL", label: "All approvers below" },
          { value: "ANY", label: "Any one of them" },
          { value: "MIN_N", label: "At least a number of them" },
        ]} />
        {completion === "MIN_N" && (
          <TextField control={control} name={`${path}.min_approvals`} label="How many" inputMode="numeric" />
        )}
      </div>
      <ul className="mt-4 space-y-3">
        {approvers.fields.map((field, index) => (
          <ApproverFields key={field.id} form={form} path={`${path}.approvers.${index}`} number={index + 1}
            onRemove={approvers.fields.length > 1 ? () => approvers.remove(index) : undefined} />
        ))}
      </ul>
      <div className="mt-3 mb-4 flex flex-wrap gap-2">
        <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => approvers.append(newApprover())}>
          Add approver
        </Button>
        {onRemove && <Button look="quiet" onClick={onRemove}>Remove level {level + 1}</Button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField control={control} name={`${path}.remarks_required`} label="Remarks are required" />
        <CheckboxField control={control} name={`${path}.allow_delegation`} label="May be passed to a colleague" />
      </div>
    </fieldset>
  );
}

function ApproverFields({ form, path, number, onRemove }: {
  form: FormApi; path: `rules.${number}.levels.${number}.approvers.${number}`; number: number;
  onRemove?: () => void;
}) {
  const { control } = form;
  const { company } = useCompany();
  const people = usePeople();
  const approver = useWatch({ control, name: path });
  const saved = (id: string | null) => (id ? { value: id, label: approver.name || "…" } : null);
  return (
    <li className="flex items-start gap-2 rounded-md bg-canvas p-3">
      <div className="grid min-w-0 grow gap-3 sm:grid-cols-2">
        <SelectField control={control} name={`${path}.type`} label={`Approver ${number}`} options={APPROVER_TYPES} />
        {needsRole(approver.type) && (
          <ComboboxField control={control} name={`${path}.role_id`} label="Role"
            source={[company.id, "role-names"]} load={(q) => roleNameOptions(company.id, q)}
            selected={saved(approver.role_id)}
            onPick={(option) => form.setValue(`${path}.name`, option?.label ?? "")} />
        )}
        {needsRole(approver.type) && (
          <SelectField control={control} name={`${path}.holder_rule`} label="If several people have it"
            options={[
              { value: "ANY", label: "One of them is enough" },
              { value: "EVERY", label: "Every one of them must approve" },
            ]} />
        )}
        {approver.type === "USER" && (
          <ComboboxField control={control} name={`${path}.user_id`} label="Person"
            source={[company.id, "people"]} load={people}
            selected={saved(approver.user_id)}
            onPick={(option) => form.setValue(`${path}.name`, option?.label ?? "")} />
        )}
      </div>
      {onRemove && (
        <Button look="quiet" onClick={onRemove} aria-label={`Remove approver ${number}`}
          icon={<Trash2 className="size-4" aria-hidden />} />
      )}
    </li>
  );
}
