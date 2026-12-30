import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewOrder } from "@/modules/purchase-orders/components/order-form";

export const metadata: Metadata = { title: "Add purchase order" };

export default async function Page({ searchParams }: PageProps<"/purchase-orders/new">) {
  const { requisition } = await searchParams;
  return (
    <CompanyPage needs={["anywhere:purchase_orders.create"]}>
      <NewOrder requisitionId={typeof requisition === "string" ? requisition : ""} />
    </CompanyPage>
  );
}
