"use client";

import { useState } from "react";

import { Table } from "@/components/data-table";
import { LineTotals } from "@/components/line-totals";
import { Button, ButtonLink } from "@/components/ui/button";
import { MoreMenu } from "@/components/ui/more-menu";
import { Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { isZero, plain } from "@/lib/decimal";
import { words } from "@/lib/words";
import { ActionDialog, type ActionLook } from "@/modules/documents/components/action-dialog";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { Traceability } from "@/modules/procurement/components/traceability";
import type { RequisitionAction, RequisitionRecord } from "@/modules/requisitions/api";
import { useActOnRequisition, useRequisition } from "@/modules/requisitions/hooks";
import { formatAmount, formatDay, formatNumber } from "@/utils/format";

const LOOKS: Record<RequisitionAction, ActionLook> = {
  submit: {
    title: "Send for approval?", submit: "Send for approval", done: "Sent for approval.",
    text: "It cannot be edited while it is being approved.",
  },
  resubmit: {
    title: "Send for approval again?", submit: "Send again", done: "Sent for approval again.",
    text: "It cannot be edited while it is being approved.",
  },
  cancel: {
    title: "Cancel this requisition?", submit: "Cancel requisition", done: "Requisition cancelled.",
    text: "This cannot be undone.", reason: "Reason", danger: true,
  },
};

export function RequisitionDetail({ requisitionId }: { requisitionId: string }) {
  const query = useRequisition(requisitionId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return <Loaded requisition={query.data} />;
}

function Loaded({ requisition }: { requisition: RequisitionRecord }) {
  const { document } = requisition;
  const act = useActOnRequisition(document.id);
  const [asking, setAsking] = useState<{ action: RequisitionAction; version: number } | null>(null);
  const may = (action: string) => document.available_actions.includes(action);
  const button = (action: RequisitionAction, label: string, look?: "primary") => may(action) && (
    <Button look={look}
      onClick={() => setAsking({ action, version: document.row_version })}>{label}</Button>
  );
  const money = (amount: string) => formatAmount(amount, document.currency);
  return (
    <>
      <DocumentPage document={document}
        details={[
          ["Date", formatDay(requisition.requisition_date)],
          ["Required by", formatDay(requisition.required_date)],
          ["CC code", requisition.cost_centre
            && `${requisition.cost_centre.code} (${requisition.cost_centre.name})`],
          ["Priority", words(requisition.priority)],
          ["Remarks", requisition.remarks],
        ]}
        more={<Traceability documentId={document.id} />}
        actions={<>
          {may("edit") && <ButtonLink href={`/requisitions/${document.id}/edit`}>Edit</ButtonLink>}
          {button("submit", "Send for approval", "primary")}
          {button("resubmit", "Send again", "primary")}
          {may("convert") && (
            <ButtonLink look="primary" href={`/purchase-orders/new?requisition=${document.id}`}>
              Make purchase order
            </ButtonLink>
          )}
          <MoreMenu items={[may("cancel") && {
            label: "Cancel requisition",
            onClick: () => setAsking({ action: "cancel", version: document.row_version }),
          }]} />
        </>}>
        <Section title="Items">
          {requisition.items.length === 0 ? <EmptyState title="No items yet" /> : (
            <>
              <Table caption="Items" rows={requisition.items} rowKey={(item) => item.id} columns={[
                {
                  header: "Product", cell: (item) => (
                    <>
                      <span className="font-medium">{item.product_name}</span>
                      <span className="block text-sm break-words text-muted">
                        {[item.product_code, item.description, item.specification].filter(Boolean).join(" · ")}
                      </span>
                      <span className="block text-sm text-muted md:hidden">
                        {money(item.est_unit_price)} each, GST {plain(item.tax_rate)}%
                      </span>
                    </>
                  ),
                },
                {
                  header: "Quantity", align: "right", cell: (item) => (
                    <span className="tabular-nums">
                      {formatNumber(item.quantity)} {item.unit_code}
                      {!isZero(item.ordered_quantity) && (
                        <span className="block text-sm text-muted">
                          {formatNumber(item.ordered_quantity)} ordered, {formatNumber(item.balance)} left
                        </span>
                      )}
                    </span>
                  ),
                },
                {
                  header: "Price", wide: true, align: "right",
                  cell: (item) => <span className="tabular-nums">{money(item.est_unit_price)}</span>,
                },
                {
                  header: "GST", wide: true, align: "right", cell: (item) => (
                    <span className="tabular-nums">
                      {money(item.tax_amount)}
                      <span className="block text-sm text-muted">{plain(item.tax_rate)}%</span>
                    </span>
                  ),
                },
                {
                  header: "Total", align: "right",
                  cell: (item) => <span className="tabular-nums">{money(item.total)}</span>,
                },
              ]} />
              <LineTotals rows={[
                ["Before GST", money(requisition.subtotal)],
                ["GST", money(requisition.tax_amount)],
                ["Total", money(requisition.total)],
              ]} />
            </>
          )}
        </Section>
      </DocumentPage>
      {asking && (
        <ActionDialog look={LOOKS[asking.action]} onClose={() => setAsking(null)}
          run={(remarks) => act.mutateAsync({
            action: asking.action, row_version: asking.version, remarks,
          })} />
      )}
    </>
  );
}
