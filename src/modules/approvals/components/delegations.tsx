"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { DataTable } from "@/components/data-table";
import { CheckFilter } from "@/components/filters";
import { ComboboxField, SelectField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/contexts/auth-context";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { optionalChoice, optionalText, requiredChoice, requiredDate } from "@/lib/fields";
import { colleagueOptions, type Delegation } from "@/modules/approvals/api";
import {
  useCreateDelegation, useDelegations, useEndDelegation,
} from "@/modules/approvals/hooks";
import { useDocumentTypes } from "@/modules/documents/hooks";
import { projectOptions } from "@/modules/projects/api";
import { ProjectName } from "@/modules/projects/components/project-name";
import { formatDay, today } from "@/utils/format";

const FILTERS = ["everyone"] as const;

function state(row: Delegation): { text: string; tone?: "ok" | "brand" } {
  if (row.ended_at) return { text: "Ended early" };
  if (row.ends_on < today()) return { text: "Over" };
  return row.starts_on > today()
    ? { text: "Planned", tone: "brand" } : { text: "Active", tone: "ok" };
}

export function Delegations() {
  const me = useMe();
  const { access } = useCompany();
  const params = useListParams(FILTERS);
  const everyone = access.can("approvals.view") && params.extra.everyone === "yes";
  const query = useDelegations({ page: params.page, ...(everyone && { everyone }) });
  const types = useDocumentTypes().data ?? [];
  const end = useEndDelegation();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [ending, setEnding] = useState<Delegation | null>(null);
  const mayEnd = (row: Delegation) => ["Active", "Planned"].includes(state(row).text)
    && (row.delegator.id === me.id || access.can("approvals.configure"));

  return (
    <>
      <PageHeader title="Cover while away"
        description="While you are away, new approvals for you go to a colleague."
        actions={<>
          <ButtonLink href="/approvals">Back to approvals</ButtonLink>
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAdding(true)}>Arrange cover</Button>
        </>} />
      <DataTable query={query} params={params} withStatus={false} caption="Cover while away"
        rowKey={(row) => row.id}
        filters={access.can("approvals.view") && (
          <CheckFilter label="Show everyone in the company" checked={everyone}
            onChange={(checked) => params.change({ everyone: checked ? "yes" : "" })} />
        )}
        empty={<EmptyState title="No cover arranged">
          What you already have in your inbox stays with you. Pass it on from its own page.
        </EmptyState>}
        columns={[
          {
            header: "Who", cell: (row) => (
              <>
                <span className="font-semibold">{row.delegate.full_name}</span>
                {" for "}{row.delegator.full_name}
                {row.reason && <span className="block text-sm break-words text-muted">{row.reason}</span>}
                <span className="block text-sm text-muted md:hidden">
                  {formatDay(row.starts_on)} – {formatDay(row.ends_on)}
                </span>
              </>
            ),
          },
          {
            header: "Days", wide: true,
            cell: (row) => `${formatDay(row.starts_on)} – ${formatDay(row.ends_on)}`,
          },
          {
            header: "For", wide: true, cell: (row) => (
              <>
                {row.doc_type
                  ? types.find((type) => type.code === row.doc_type)?.label ?? row.doc_type
                  : "All documents"}
                {row.project_id && (
                  <span className="block text-sm text-muted"><ProjectName id={row.project_id} /></span>
                )}
              </>
            ),
          },
          {
            header: "Status", cell: (row) => <Badge tone={state(row).tone}>{state(row).text}</Badge>,
          },
          {
            header: "Action", align: "right", cell: (row) => mayEnd(row) && (
              <Button look="quiet" onClick={() => setEnding(row)}
                aria-label={`End the cover by ${row.delegate.full_name}`}>End</Button>
            ),
          },
        ]} />
      {adding && <AddDialog onClose={() => setAdding(false)} />}
      {ending && (
        <ConfirmDialog title="End this cover?" confirm="End" onClose={() => setEnding(null)}
          onConfirm={async () => {
            await end.mutateAsync(ending.id);
            toast.done("The cover has ended.");
          }}>
          New approvals go to {ending.delegator.full_name} again. What{" "}
          {ending.delegate.full_name} already has stays with them.
        </ConfirmDialog>
      )}
    </>
  );
}

const schema = z.object({
  delegate_user_id: requiredChoice, starts_on: requiredDate, ends_on: requiredDate,
  doc_type: optionalChoice, project_id: optionalChoice, reason: optionalText(500),
});

function AddDialog({ onClose }: { onClose: () => void }) {
  const { company, access } = useCompany();
  const create = useCreateDelegation();
  const toast = useToast();
  const types = useDocumentTypes().data ?? [];
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      delegate_user_id: "", starts_on: today(), ends_on: "", doc_type: "", project_id: null,
      reason: "",
    },
  });
  const { control } = form;
  const mayChoose = access.approves || access.can("approvals.configure");
  return (
    <Dialog title="Arrange cover" onClose={onClose}
      description="Your colleague needs a role that may approve the same documents.">
      <Form form={form} submit="Arrange cover" onCancel={onClose} blocked={!mayChoose}
        codes={{ DELEGATION_OVERLAP: "starts_on" }}
        onSubmit={async (values) => {
          await create.mutateAsync(values);
          toast.done("Cover arranged.");
          onClose();
        }}>
        {mayChoose ? (
          <ComboboxField control={control} name="delegate_user_id" label="Colleague"
            source={[company.id, "colleagues"]} load={(q) => colleagueOptions(company.id, q)} />
        ) : (
          <Alert tone="info">
            You do not approve anything in this company, so there is nothing to cover.
          </Alert>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="starts_on" label="First day" type="date" />
          <TextField control={control} name="ends_on" label="Last day" type="date" />
        </div>
        <SelectField control={control} name="doc_type" label="Documents" options={[
          { value: "", label: "All documents" },
          ...types.map(({ code, label }) => ({ value: code, label })),
        ]} />
        <ComboboxField control={control} name="project_id" label="Project" optional
          placeholder="All projects" source={[company.id, "projects"]}
          load={(q) => projectOptions(company.id, q)} />
        <TextField control={control} name="reason" label="Reason" optional />
      </Form>
    </Dialog>
  );
}
