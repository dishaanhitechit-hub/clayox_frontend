"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { DataTable } from "@/components/data-table";
import { SelectFilter, oneOf } from "@/components/filters";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { words } from "@/lib/words";
import type { Workflow, WorkflowFilter } from "@/modules/approvals/api";
import { useWorkflows } from "@/modules/approvals/hooks";
import { DepartmentName } from "@/modules/departments/components/department-name";
import { useDocumentTypes } from "@/modules/documents/hooks";
import { ProjectName } from "@/modules/projects/components/project-name";
import { formatDay } from "@/utils/format";

import { SetupTabs } from "./setup-tabs";

const FILTERS = ["type", "state"] as const;
const STATES = ["DRAFT", "ACTIVE", "INACTIVE"];

export function WorkflowList() {
  const { company, access } = useCompany();
  const params = useListParams(FILTERS);
  const types = useDocumentTypes().data ?? [];
  const { page, page_size, q } = params.query;
  const type = params.extra.type.slice(0, 40);
  const state = oneOf(STATES, params.extra.state) as "" | "DRAFT" | "ACTIVE" | "INACTIVE";
  const filter = useMemo<WorkflowFilter>(() => ({
    page, page_size, q, ...(type && { doc_type: type }), ...(state && { status: state }),
  }), [page, page_size, q, type, state]);
  const typeName = (code: string) => types.find((item) => item.code === code)?.label ?? code;
  return (
    <>
      <PageHeader title="Approval setup" description={`Who approves what in ${company.name}.`}
        actions={access.can("approvals.configure") && (
          <ButtonLink href="/approval-setup/new" look="primary"
            icon={<Plus className="size-4" aria-hidden />}>Add workflow</ButtonLink>
        )} />
      <SetupTabs />
      <DataTable query={useWorkflows(filter)} params={params} withStatus={false}
        filtered={Boolean(type || state)} searchLabel="Search workflows" caption="Workflows"
        rowKey={(row) => row.id}
        filters={<>
          <SelectFilter label="Type" all="All types" value={type}
            options={types.map(({ code, label }) => ({ value: code, label }))}
            onChange={(value) => params.change({ type: value })} />
          <SelectFilter label="Status" all="All statuses" value={state}
            options={STATES.map((value) => ({ value, label: words(value) }))}
            onChange={(value) => params.change({ state: value })} />
        </>}
        empty={<EmptyState title="No workflows yet">
          Each type of document needs an active workflow before it can be approved.
        </EmptyState>}
        columns={[
          {
            header: "Workflow", cell: (row) => (
              <>
                <Link href={`/approval-setup/${row.id}`} className="font-semibold break-words text-brand hover:underline">
                  {row.name}
                </Link>
                <span className="block text-sm text-muted">
                  {typeName(row.doc_type)} · version {row.version}
                </span>
              </>
            ),
          },
          { header: "For", wide: true, cell: (row) => <Scope workflow={row} /> },
          {
            header: "Dates", wide: true, cell: (row) => row.effective_from || row.effective_to
              ? `${row.effective_from ? formatDay(row.effective_from) : "…"} – ${row.effective_to ? formatDay(row.effective_to) : "…"}`
              : "Always",
          },
          { header: "Status", align: "right", cell: (row) => <WorkflowStatus status={row.status} /> },
        ]} />
    </>
  );
}

export function Scope({ workflow }: { workflow: Workflow }) {
  if (!workflow.project_id && !workflow.department_id) return "Whole company";
  return (
    <>
      {workflow.project_id && <span className="block"><ProjectName id={workflow.project_id} /></span>}
      {workflow.department_id && (
        <span className="block">Department <DepartmentName id={workflow.department_id} /></span>
      )}
    </>
  );
}

export function WorkflowStatus({ status }: { status: string }) {
  return (
    <Badge tone={status === "ACTIVE" ? "ok" : status === "DRAFT" ? "warn" : "off"}>
      {words(status)}
    </Badge>
  );
}
