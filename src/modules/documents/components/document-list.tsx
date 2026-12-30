"use client";

import Link from "next/link";
import { useMemo } from "react";

import { Combobox } from "@/components/combobox";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { useListParams } from "@/hooks/use-list-params";
import type { DocumentFilter } from "@/modules/documents/api";
import { useDocuments } from "@/modules/documents/hooks";
import { STATUSES, words } from "@/modules/documents/wording";
import { getProject, projectOptions } from "@/modules/projects/api";
import { formatAmount, formatDate } from "@/utils/format";

import { DocumentStatus } from "./document-status";

const FILTERS = ["state", "project", "mine"] as const;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function DocumentList() {
  const { company } = useCompany();
  const params = useListParams(FILTERS);
  const { page, page_size, q } = params.query;
  // The address can be typed by hand, so only values that make sense are used.
  const state = STATUSES.includes(params.extra.state) ? params.extra.state : "";
  const project = UUID.test(params.extra.project) ? params.extra.project : "";
  const mine = params.extra.mine === "yes";
  const filter = useMemo<DocumentFilter>(() => ({
    page, page_size, q,
    ...(state && { status: state }),
    ...(project && { project_id: project }),
    ...(mine && { mine }),
  }), [page, page_size, q, state, project, mine]);

  return (
    <>
      <PageHeader title="Documents" description={company.name} />
      <DataTable query={useDocuments(filter)} params={params} withStatus={false}
        filtered={Boolean(state || project || mine)}
        searchLabel="Search number or title" caption="Documents" rowKey={(row) => row.id}
        filters={<>
          <select aria-label="Status" value={state}
            onChange={(event) => params.change({ state: event.target.value })}
            className="min-h-10 rounded-md border border-field bg-surface px-3 text-sm">
            <option value="">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status}>{words(status)}</option>)}
          </select>
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={mine} className="size-4 accent-brand"
              onChange={(event) => params.change({ mine: event.target.checked ? "yes" : "" })} />
            Created by me
          </label>
        </>}
        empty={<EmptyState title="No documents yet">
          Documents such as requisitions show up here once someone creates them.
        </EmptyState>}
        columns={[
          {
            header: "Document", cell: (row) => (
              <>
                <Link href={`/documents/${row.id}`} className="font-semibold break-words text-brand hover:underline">
                  {row.doc_number}
                </Link>
                <span className="block text-sm break-words text-muted">
                  {[row.doc_type_label, row.title].filter(Boolean).join(" · ")}
                </span>
              </>
            ),
          },
          { header: "Project", wide: true, cell: (row) => row.project.name },
          {
            header: "Created", wide: true, cell: (row) => (
              <>
                {row.created_by.full_name}
                <span className="block text-sm whitespace-nowrap text-muted">
                  {formatDate(row.created_at)}
                </span>
              </>
            ),
          },
          {
            header: "Amount", wide: true, align: "right",
            cell: (row) => (
              <span className="tabular-nums">{formatAmount(row.amount, row.currency)}</span>
            ),
          },
          { header: "Status", align: "right", cell: (row) => <DocumentStatus status={row.status} /> },
        ]} />
    </>
  );
}

function ProjectFilter({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { company } = useCompany();
  const { data, isError } = useCompanyQuery(
    "projects", ["one", value], (id) => getProject(id, value), { enabled: value !== "" },
  );
  const label = data?.name ?? (isError ? "Unknown project" : "…");
  return (
    <div className="min-w-48 grow text-sm sm:max-w-60">
      <Combobox label="Project" placeholder="All projects" clearable
        source={[company.id, "projects"]} load={(q) => projectOptions(company.id, q)}
        value={value ? { value, label } : null}
        onChange={(option) => onChange(option?.value ?? "")} />
    </div>
  );
}
