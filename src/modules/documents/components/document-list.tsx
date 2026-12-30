"use client";

import Link from "next/link";
import { useMemo } from "react";

import { DataTable } from "@/components/data-table";
import {
  CheckFilter, ProjectFilter, SelectFilter, idOrEmpty, oneOf,
} from "@/components/filters";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import type { DocumentFilter } from "@/modules/documents/api";
import { useDocuments, useDocumentTypes } from "@/modules/documents/hooks";
import { ALL_STATUSES, documentHref, statusWords } from "@/modules/documents/wording";
import { formatAmount, formatDate } from "@/utils/format";

import { DocumentStatus } from "./document-status";

const FILTERS = ["type", "state", "project", "mine"] as const;
const STATUS_OPTIONS = ALL_STATUSES.map((value) => ({ value, label: statusWords(value) }));

export function DocumentList() {
  const { company } = useCompany();
  const params = useListParams(FILTERS);
  const { page, page_size, q } = params.query;
  const types = useDocumentTypes().data ?? [];
  const type = params.extra.type.slice(0, 40);
  const state = oneOf(ALL_STATUSES, params.extra.state);
  const project = idOrEmpty(params.extra.project);
  const mine = params.extra.mine === "yes";
  const filter = useMemo<DocumentFilter>(() => ({
    page, page_size, q,
    ...(type && { doc_type: type }),
    ...(state && { status: state }),
    ...(project && { project_id: project }),
    ...(mine && { mine }),
  }), [page, page_size, q, type, state, project, mine]);

  return (
    <>
      <PageHeader title="Documents" description={company.name} />
      <DataTable query={useDocuments(filter)} params={params} withStatus={false}
        filtered={Boolean(type || state || project || mine)}
        searchLabel="Search number or title" caption="Documents" rowKey={(row) => row.id}
        filters={<>
          <SelectFilter label="Type" all="All types" value={type}
            options={types.map(({ code, label }) => ({ value: code, label }))}
            onChange={(value) => params.change({ type: value })} />
          <SelectFilter label="Status" all="All statuses" value={state} options={STATUS_OPTIONS}
            onChange={(value) => params.change({ state: value })} />
          <ProjectFilter value={project} onChange={(id) => params.change({ project: id })} />
          <CheckFilter label="Created by me" checked={mine}
            onChange={(checked) => params.change({ mine: checked ? "yes" : "" })} />
        </>}
        empty={<EmptyState title="No documents yet">
          Documents such as requisitions show up here once someone creates them.
        </EmptyState>}
        columns={[
          {
            header: "Document", cell: (row) => (
              <>
                <Link href={documentHref(row.doc_type, row.id)} className="font-semibold break-words text-brand hover:underline">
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
