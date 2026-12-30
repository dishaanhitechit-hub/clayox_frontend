import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { ProcurementOverview } from "@/modules/procurement/components/overview";

export const metadata: Metadata = { title: "Procurement" };

export default function Page() {
  return <CompanyPage needs={["anywhere:requisitions.view", "anywhere:purchase_orders.view"]}><ProcurementOverview /></CompanyPage>;
}
