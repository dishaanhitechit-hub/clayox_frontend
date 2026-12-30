"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { DataTable } from "@/components/data-table";
import { CheckFilter, ProjectFilter, SelectFilter, idOrEmpty, oneOf } from "@/components/filters";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import { words } from "@/lib/words";
import { DocumentStatus } from "@/modules/documents/components/document-status";
import { REQUISITION_STATUSES, statusWords } from "@/modules/documents/wording";
import { PRIORITIES, type Priority, type RequisitionFilter } from "@/modules/requisitions/api";
import { useRequisitions } from "@/modules/requisitions/hooks";
import { formatAmount, formatDay } from "@/utils/format";

const FILTERS = ["state", "project", "priority", "mine", "convertible"] as const;

export function RequisitionList() {
  const { company, access } = useCompany();
  const params = useListParams(FILTERS);
  const { page, page_size, q } = params.query;
  const state = oneOf(REQUISITION_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const priority = oneOf(PRIORITIES, params.extra.priority) as Priority | "";
  const mine = params.extra.mine === "yes";
  const convertible = params.extra.convertible === "yes";
  const filter = useMemo<RequisitionFilter>(() => ({
    page, page_size, q, ...(state && { status: state }), ...(project && { project_id: project }),
    ...(priority && { priority }), ...(mine && { mine }), ...(convertible && { convertible }),
  }), [page, page_size, q, state, project, priority, mine, convertible]);
  return (
    <>
      <PageHeader title="Requisitions" description={`What ${company.name} needs to buy.`}
        actions={access.canAnywhere("requisitions.create") && (
          <ButtonLink href="/requisitions/new" look="primary"
            icon={<Plus className="size-4" aria-hidden />}>Add requisition</ButtonLink>
        )} />
      <DataTable query={useRequisitions(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project || priority || mine || convertible)}
        searchLabel="Search number or purpose" caption="Requisitions"
        rowKey={(row) => row.document.id}
        filters={<>
          <SelectFilter label="Status" all="All statuses" value={state}
            options={REQUISITION_STATUSES.map((value) => ({ value, label: statusWords(value) }))}
            onChange={(value) => params.change({ state: value })} />
          <SelectFilter label="Priority" all="All priorities" value={priority}
            options={PRIORITIES.map((value) => ({ value, label: words(value) }))}
            onChange={(value) => params.change({ priority: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
          <CheckFilter label="Created by me" checked={mine}
            onChange={(checked) => params.change({ mine: checked ? "yes" : "" })} />
          <CheckFilter label="Still to order" checked={convertible}
            onChange={(checked) => params.change({ convertible: checked ? "yes" : "" })} />
        </>}
        empty={<EmptyState title="No requisitions yet">
          A requisition says what a project needs. After approval it is ordered.
        </EmptyState>}
        columns={[
          {
            header: "Requisition", cell: ({ document, priority: urgency }) => (
              <>
                <span className="flex flex-wrap items-center gap-2">
                  <Link href={`/requisitions/${document.id}`} className="font-semibold break-words text-brand hover:underline">
                    {document.doc_number}
                  </Link>
                  {(urgency === "HIGH" || urgency === "URGENT") && (
                    <Badge tone={urgency === "URGENT" ? "danger" : "warn"}>{words(urgency)}</Badge>
                  )}
                </span>
                <span className="block text-sm break-words text-muted">{document.title ?? "—"}</span>
              </>
            ),
          },
          { header: "Project", wide: true, cell: ({ document }) => document.project.name },
          { header: "Created by", wide: true, cell: ({ document }) => document.created_by.full_name },
          { header: "Required by", wide: true, cell: (row) => formatDay(row.required_date) },
          {
            header: "Amount", wide: true, align: "right", cell: ({ document }) => (
              <span className="tabular-nums">{formatAmount(document.amount, document.currency)}</span>
            ),
          },
          {
            header: "Status", align: "right",
            cell: ({ document }) => <DocumentStatus status={document.status} />,
          },
        ]} />
    </>
  );
}
