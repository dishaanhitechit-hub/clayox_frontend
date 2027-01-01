import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { TruckReport } from "@/modules/inventory/components/report";

export const metadata: Metadata = { title: "Truck report" };

export default function Page() {
  return <CompanyPage needs={["anywhere:dispatches.view"]}><TruckReport /></CompanyPage>;
}
