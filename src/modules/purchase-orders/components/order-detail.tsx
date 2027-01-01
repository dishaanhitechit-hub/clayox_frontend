"use client";

import Link from "next/link";
import { useState } from "react";

import { Table } from "@/components/data-table";
import { LineTotals } from "@/components/line-totals";
import { Button, ButtonLink } from "@/components/ui/button";
import { MoreMenu } from "@/components/ui/more-menu";
import { Section } from "@/components/ui/section";
import { Alert, ErrorState, Loading } from "@/components/ui/states";
import { isZero, plain } from "@/lib/decimal";
import { stateName } from "@/lib/gst-states";
import { ActionDialog, type ActionLook } from "@/modules/documents/components/action-dialog";
import { DocumentPage } from "@/modules/documents/components/document-detail";
import { Traceability } from "@/modules/procurement/components/traceability";
import type { OrderAction, OrderItem, OrderRecord } from "@/modules/purchase-orders/api";
import { useActOnOrder, useOrder } from "@/modules/purchase-orders/hooks";
import { formatAmount, formatDateTime, formatDay, formatNumber } from "@/utils/format";

const LOOKS: Record<OrderAction, ActionLook> = {
  submit: {
    title: "Send for approval?", submit: "Send for approval", done: "Sent for approval.",
    text: "It cannot be edited while it is being approved.",
  },
  resubmit: {
    title: "Send for approval again?", submit: "Send again", done: "Sent for approval again.",
    text: "It cannot be edited while it is being approved.",
  },
  issue: {
    title: "Issue this order?", submit: "Issue", done: "Purchase order issued.",
    text: "From now on this version counts as the one the supplier has. Nothing is sent to the supplier by the app.",
  },
  revise: {
    title: "Change this issued order?", submit: "Open for a change", done: "You can edit it now.",
    text: "The supplier's version stays valid until the change is approved and issued.",
    reason: "Why does it change?",
  },
  cancel: {
    title: "Cancel this order?", submit: "Cancel order", done: "Purchase order cancelled.",
    text: "This cannot be undone. The quantities can be ordered again.", reason: "Reason",
    danger: true,
  },
};

export function OrderDetail({ orderId }: { orderId: string }) {
  const query = useOrder(orderId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return <Loaded order={query.data} />;
}

function Loaded({ order }: { order: OrderRecord }) {
  const { document } = order;
  const act = useActOnOrder(document.id);
  const [asking, setAsking] = useState<{ action: OrderAction; version: number } | null>(null);
  const may = (action: string) => document.available_actions.includes(action);
  const button = (action: OrderAction, label: string, look?: "primary") => may(action) && (
    <Button look={look}
      onClick={() => setAsking({ action, version: document.row_version })}>{label}</Button>
  );
  const money = (amount: string) => formatAmount(amount, document.currency);
  // The supplier has another version than the one on this page.
  const differs = order.issued_revision_no !== null
    && (order.issued_revision_no !== document.current_revision || document.status !== "ISSUED");
  return (
    <>
      <DocumentPage document={document}
        details={[
          ["Supplier", `${order.supplier.name} (${order.supplier.code})`],
          ["Supplier's GSTIN", order.supplier.gstin],
          ["Supplier's state", stateName(order.supplier_state)],
          ["Place of supply", stateName(order.place_of_supply)],
          ["Order date", formatDay(order.order_date)],
          ["Expected delivery", formatDay(order.expected_delivery)],
          ["Payment terms", order.payment_terms], ["Delivery terms", order.delivery_terms],
          ["Delivery address", order.delivery_address],
          ["Issued", order.issued_at
            && `${formatDateTime(order.issued_at)}, revision ${order.issued_revision_no}`],
          ["Remarks", order.remarks],
        ]}
        more={<Traceability documentId={document.id} />}
        actions={<>
          {button("revise", "Change issued order")}
          {may("edit") && <ButtonLink href={`/purchase-orders/${document.id}/edit`}>Edit</ButtonLink>}
          {button("submit", "Send for approval", "primary")}
          {button("resubmit", "Send again", "primary")}
          {button("issue", "Issue", "primary")}
          <MoreMenu items={[may("cancel") && {
            label: "Cancel order",
            onClick: () => setAsking({ action: "cancel", version: document.row_version }),
          }]} />
        </>}>
        {differs && document.status !== "CANCELLED" && (
          <Alert tone="info" className="mb-5">
            The supplier still has revision {order.issued_revision_no}. You can read it under Revisions.
          </Alert>
        )}
        <Section title="Items">
          <Table caption="Items" rows={order.items} rowKey={(item) => item.id} columns={[
            {
              header: "Product", cell: (item) => (
                <>
                  <span className="font-medium">{item.product_name}</span>
                  <span className="block text-sm break-words text-muted">
                    {[item.product_code, item.description, item.specification].filter(Boolean).join(" · ")}
                  </span>
                  <Link href={`/requisitions/${item.requisition_id}`} className="block text-sm underline decoration-field underline-offset-4 hover:decoration-ink">
                    {item.requisition_number}
                  </Link>
                  <span className="block text-sm text-muted md:hidden">
                    {money(item.unit_price)} each, GST {plain(item.gst_rate)}%
                  </span>
                </>
              ),
            },
            {
              header: "Quantity", align: "right", cell: (item) => (
                <span className="tabular-nums">
                  {formatNumber(item.quantity)} {item.unit_code}
                  {!isZero(item.received_quantity) && (
                    <span className="block text-sm text-muted">
                      {formatNumber(item.received_quantity)} received
                    </span>
                  )}
                  {item.issued_quantity !== null && item.issued_quantity !== item.quantity && (
                    <span className="block text-sm text-muted">
                      supplier has {formatNumber(item.issued_quantity)}
                    </span>
                  )}
                </span>
              ),
            },
            {
              header: "Price", wide: true, align: "right", cell: (item) => (
                <span className="tabular-nums">
                  {money(item.unit_price)}
                  {!isZero(item.discount) && (
                    <span className="block text-sm text-muted">less {money(item.discount)}</span>
                  )}
                </span>
              ),
            },
            {
              header: "Before GST", wide: true, align: "right",
              cell: (item) => <span className="tabular-nums">{money(item.taxable)}</span>,
            },
            { header: "GST", wide: true, align: "right", cell: (item) => <Gst item={item} money={money} /> },
            {
              header: "Total", align: "right",
              cell: (item) => <span className="tabular-nums">{money(item.total)}</span>,
            },
          ]} />
          <LineTotals rows={[
            ["Before GST", money(order.taxable)],
            ...(isZero(order.igst) || !isZero(order.cgst)
              ? [["CGST", money(order.cgst)], ["SGST", money(order.sgst)]] as [string, string][]
              : [["IGST", money(order.igst)]] as [string, string][]),
            ["Total", money(order.total)],
          ]} />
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

function Gst({ item, money }: { item: OrderItem; money: (amount: string) => string }) {
  const parts = isZero(item.igst)
    ? [["CGST", item.cgst], ["SGST", item.sgst]] : [["IGST", item.igst]];
  return (
    <span className="tabular-nums">
      {plain(item.gst_rate)}%
      {parts.map(([name, amount]) => (
        <span key={name} className="block text-sm text-muted">{name} {money(amount!)}</span>
      ))}
    </span>
  );
}
