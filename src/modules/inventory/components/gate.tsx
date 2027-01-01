"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { DataTable } from "@/components/data-table";
import { ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { ComboboxField, TextAreaField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { createOnce } from "@/modules/documents/actions";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { GATE_STATUSES, statusWords } from "@/modules/documents/wording";
import type { Gate, GateRecord } from "@/modules/inventory/api";
import { gateHooks } from "@/modules/inventory/hooks";
import { gateForm, gateSchema, type GateInput, type GateValues } from "@/modules/inventory/schemas";
import { projectOptions } from "@/modules/projects/api";
import { formatDateTime } from "@/utils/format";
import { newKey } from "@/utils/new-key";

import { TruckFields } from "./forms";
import {
  EditPage, Numbers, WithRecord, kg, numberColumn, statusColumn, truckDetails, useActions,
} from "./parts";

export function GateList() {
  const { access } = useCompany();
  const params = useListParams(["state", "project"] as const);
  const { page, page_size, q } = params.query;
  const state = oneOf(GATE_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const filter = useMemo(() => ({
    page, page_size, q, ...(state && { status: state }), ...(project && { project_id: project }),
  }), [page, page_size, q, state, project]);
  return (
    <>
      <PageHeader title="Gate inward" actions={access.canAnywhere("gate_entries.create") && (
        <ButtonLink href="/gate-entries/new" look="primary">Add gate entry</ButtonLink>
      )} />
      <DataTable query={gateHooks.useList(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project)} searchLabel="Search truck, sender or challan"
        caption="Gate inward notes" rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Status" all="All statuses" value={state}
            options={GATE_STATUSES.map((value) => ({ value, label: gateStatus(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
        </>}
        empty={<EmptyState title="No trucks yet">
          Write down each truck that brings goods through the gate.
        </EmptyState>}
        columns={[
          numberColumn<Gate>("Gate entry", (row) => `${row.vehicle.number} · ${row.party}`),
          { header: "Project", wide: true, cell: (row) => row.document.project.name },
          { header: "Arrived", wide: true, cell: (row) => formatDateTime(row.arrived_at) },
          { header: "Net weight", wide: true, align: "right", cell: (row) => <Numbers>{kg(row.net_kg)}</Numbers> },
          statusColumn(),
        ]} />
    </>
  );
}

/** A draft here is a truck that is still inside. */
const gateStatus = (status: string) => (status === "DRAFT" ? "Inside (draft)" : statusWords(status));

const LOOKS = {
  confirm: {
    title: "Is the truck leaving?", submit: "Truck out", done: "The truck has left.",
    text: "The time is written down, and this note cannot be edited afterwards.",
  },
  cancel: {
    title: "Cancel this gate entry?", submit: "Cancel gate entry", done: "Gate entry cancelled.",
    text: "This cannot be undone.", reason: "Reason", danger: true,
  },
};

export const GateDetail = ({ entryId }: { entryId: string }) => (
  <WithRecord query={gateHooks.useOne(entryId)}>{(entry) => <Detail entry={entry} />}</WithRecord>
);

function Detail({ entry }: { entry: GateRecord }) {
  const act = gateHooks.useAct(entry.document.id);
  const actions = useActions(entry.document, act.mutateAsync, LOOKS);
  return (
    <>
      <DocumentPage document={entry.document} actions={<>{actions.buttons}{actions.menu}</>}
        details={[
          ["Sent by", entry.party], ["Challan number", entry.challan_no],
          ["Material", entry.material], ...truckDetails(entry),
          ["Arrived", formatDateTime(entry.arrived_at)],
          ["Left", entry.departed_at && formatDateTime(entry.departed_at)],
          ["Remarks", entry.remarks],
        ]} />
      {actions.dialog}
    </>
  );
}

export const NewGateEntry = () => (
  <>
    <PageHeader title="Add gate entry" description="Write it when the truck comes in. Add the empty weight when it is unloaded." />
    <GateForm />
  </>
);

export const EditGateEntry = ({ entryId }: { entryId: string }) => (
  <EditPage query={gateHooks.useOne(entryId)} reload={gateHooks.useReload(entryId)}>
    {(entry, onReload) => <GateForm entry={entry} onReload={onReload} />}
  </EditPage>
);

function GateForm({ entry, onReload }: {
  entry?: GateRecord & { row_version: number }; onReload?: () => Promise<void>;
}) {
  const { company, access } = useCompany();
  const router = useRouter();
  const toast = useToast();
  const create = gateHooks.useCreate();
  const update = gateHooks.useUpdate(entry?.document.id ?? "");
  const [key] = useState(newKey);
  const form = useForm<GateInput, unknown, GateValues>({
    resolver: zodResolver(gateSchema), defaultValues: gateForm(entry),
  });
  const { control } = form;
  return (
    <Form form={form} submit={entry ? "Save" : "Save gate entry"} onReload={onReload}
      onCancel={() => router.push(entry ? `/gate-entries/${entry.document.id}` : "/gate-entries")}
      onSubmit={async ({ project_id, ...fields }) => {
        const saved = entry
          ? await update.mutateAsync({ ...fields, row_version: entry.row_version })
          : await createOnce(() => create.mutateAsync({ key, body: { project_id, ...fields } }));
        toast.done(entry ? "Gate entry saved." : `${saved.document.doc_number} was saved.`);
        router.push(`/gate-entries/${saved.document.id}`);
      }}>
      <Section title="Truck"><TruckFields form={form} row={entry} /></Section>
      <Section title="Goods">
        <div className="grid gap-4 sm:grid-cols-2">
          {!entry && (
            <ComboboxField control={control} name="project_id" label="Project"
              source={[company.id, "projects", "gate"]}
              load={async (q) => (await projectOptions(company.id, q))
                .filter(({ value }) => access.canInProject("gate_entries.create", value))} />
          )}
          <TextField control={control} name="party" label="Sent by" placeholder="Supplier or sender" />
          <TextField control={control} name="challan_no" label="Challan number" optional />
          <TextField control={control} name="material" label="Material" optional placeholder="Cement, 400 bags" />
        </div>
        <div className="mt-4">
          <TextAreaField control={control} name="remarks" label="Remarks" optional rows={2} />
        </div>
      </Section>
    </Form>
  );
}
