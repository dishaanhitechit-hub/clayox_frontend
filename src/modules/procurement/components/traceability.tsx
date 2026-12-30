"use client";

import Link from "next/link";

import { FoldedSection } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { isZero } from "@/lib/decimal";
import { DocumentStatus } from "@/modules/documents/components/document-status";
import { documentHref } from "@/modules/documents/wording";
import { getTrace, type TracedDocument, type TracedOrder } from "@/modules/procurement/api";
import { formatNumber } from "@/utils/format";

/** From a requisition to its orders, or from an order back to its requisitions. */
export function Traceability({ documentId }: { documentId: string }) {
  const query = useCompanyQuery("procurement", ["trace", documentId], (id) => getTrace(id, documentId));
  return (
    <FoldedSection title="From requisition to order">
      {query.isPending && <Loading />}
      {!query.data && query.isError && (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      )}
      {query.data?.length === 0 && (
        <EmptyState title="Nothing to show">You may not see the requisition behind this order.</EmptyState>
      )}
      <ul className="divide-y divide-line">
        {query.data?.map((requisition) => (
          <li key={requisition.document.id} className="py-4 first:pt-0">
            <p><DocumentLink document={requisition.document} currentId={documentId} /></p>
            <ul className="mt-2 space-y-3">
              {requisition.items.map((item) => (
                <li key={item.id}>
                  <p>
                    <span className="font-medium">{item.product_name}</span>{" "}
                    <span className="text-sm text-muted tabular-nums">
                      {formatNumber(item.quantity)} {item.unit_code} needed,{" "}
                      {formatNumber(item.ordered_quantity)} ordered, {formatNumber(item.balance)} left
                    </span>
                  </p>
                  <ul className="mt-1 space-y-1 border-l-2 border-line pl-3 text-sm">
                    {item.orders.map((order, index) => (
                      <OrderLine key={index} order={order} unit={item.unit_code} currentId={documentId} />
                    ))}
                    {item.orders.length === 0 && <li className="text-muted">Not ordered yet</li>}
                  </ul>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </FoldedSection>
  );
}

function OrderLine({ order, unit, currentId }: {
  order: TracedOrder; unit: string; currentId: string;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="tabular-nums">
        {formatNumber(order.released ? order.order_quantity : order.held_quantity)} {unit}
      </span>
      {order.document
        ? <DocumentLink document={order.document} currentId={currentId} />
        : <span className="text-muted">in an order you may not see</span>}
      {order.released && (
        <span className="text-muted">{isZero(order.order_quantity) ? "(taken out)" : "(free again)"}</span>
      )}
    </li>
  );
}

function DocumentLink({ document, currentId }: { document: TracedDocument; currentId: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {document.id === currentId ? <span className="font-medium">{document.doc_number}</span> : (
        <Link href={documentHref(document.doc_type, document.id)} className="font-medium hover:underline">
          {document.doc_number}
        </Link>
      )}
      <DocumentStatus status={document.status} />
    </span>
  );
}
