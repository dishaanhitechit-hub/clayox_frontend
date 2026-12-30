import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditOrder } from "@/modules/purchase-orders/components/order-form";

export const metadata: Metadata = { title: "Edit purchase order" };

export default async function Page({ params }: PageProps<"/purchase-orders/[orderId]/edit">) {
  const { orderId } = await params;
  return <CompanyPage needs={["anywhere:purchase_orders.view"]}><EditOrder orderId={orderId} /></CompanyPage>;
}
