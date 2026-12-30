import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { OrderList } from "@/modules/purchase-orders/components/order-list";

export const metadata: Metadata = { title: "Purchase orders" };

export default function Page() {
  return <CompanyPage needs={["anywhere:purchase_orders.view"]}><OrderList /></CompanyPage>;
}
