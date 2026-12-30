import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { OrderDetail } from "@/modules/purchase-orders/components/order-detail";

export const metadata: Metadata = { title: "Purchase order" };

export default async function Page({ params }: PageProps<"/purchase-orders/[orderId]">) {
  const { orderId } = await params;
  return <CompanyPage needs={["anywhere:purchase_orders.view"]}><OrderDetail orderId={orderId} /></CompanyPage>;
}
