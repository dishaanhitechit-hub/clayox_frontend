"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/data-table";
import { SetActiveDialog } from "@/components/set-active-dialog";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { useListParams } from "@/hooks/use-list-params";
import type { CostCentre } from "@/modules/cost-centres/api";
import { useCostCentres, useSetCostCentreActive } from "@/modules/cost-centres/hooks";
import { formatMoney } from "@/utils/format";

import { CreateCostCentreDialog, EditCostCentreDialog } from "./cost-centre-form";

type Asking = { what: "add" } | { what: "edit" | "active"; row: CostCentre } | null;

export function CostCentreList() {
  const { company, access } = useCompany();
  const params = useListParams();
  const query = useCostCentres(params.query);
  const setActive = useSetCostCentreActive();
  const [asking, setAsking] = useState<Asking>(null);
  const close = () => setAsking(null);
  const mayEdit = (row: CostCentre) => row.project_id
    ? access.canInProject("cost_centres.edit", row.project_id) : access.can("cost_centres.edit");
  const seesAll = access.canAnywhere("cost_centres.view");

  return (
    <>
      <PageHeader title="CC codes" description={`What ${company.name} books costs to.`}
        actions={access.canAnywhere("cost_centres.create") && (
          <Button look="primary" icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setAsking({ what: "add" })}>Add CC code</Button>
        )} />
      <DataTable query={query} params={params} searchLabel="Search code or name"
        caption="CC codes" rowKey={(row) => row.id} withStatus={seesAll}
        empty={<EmptyState title="No CC codes yet">
          A requisition needs one before it can be sent for approval.
        </EmptyState>}
        columns={[
          {
            header: "CC code", cell: (row) => (
              <>
                <span className="font-semibold">{row.code}</span>
                <span className="block text-sm text-muted">{row.name}</span>
              </>
            ),
          },
          { header: "Project", wide: true, cell: (row) => row.project_code ?? "Every project" },
          ...(seesAll ? [{
            header: "Budget", wide: true, align: "right" as const, cell: (row: CostCentre) => (
              <span className="tabular-nums">{row.budget ? formatMoney(row.budget) : "—"}</span>
            ),
          }] : []),
          { header: "Status", cell: (row) => <StatusBadge active={row.is_active} /> },
          ...(access.canAnywhere("cost_centres.edit") ? [{
            header: "Action", align: "right" as const, cell: (row: CostCentre) => mayEdit(row) && (
              <span className="flex flex-wrap justify-end">
                <Button look="quiet" aria-label={`Edit ${row.code}`}
                  onClick={() => setAsking({ what: "edit", row })}>Edit</Button>
                <Button look="quiet" onClick={() => setAsking({ what: "active", row })}
                  aria-label={`${row.is_active ? "Deactivate" : "Activate"} ${row.code}`}>
                  {row.is_active ? "Deactivate" : "Activate"}
                </Button>
              </span>
            ),
          }] : []),
        ]} />
      {asking?.what === "add" && <CreateCostCentreDialog onClose={close} />}
      {asking?.what === "edit" && <EditCostCentreDialog costCentre={asking.row} onClose={close} />}
      {asking?.what === "active" && (
        <SetActiveDialog name={asking.row.code} active={asking.row.is_active} onClose={close}
          onConfirm={(active) => setActive.mutateAsync({ costCentreId: asking.row.id, active })} />
      )}
    </>
  );
}
