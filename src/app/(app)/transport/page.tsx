import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { VehicleList } from "@/modules/inventory/components/lists";

export const metadata: Metadata = { title: "Trucks" };

export default function Page() {
  return <CompanyPage><VehicleList /></CompanyPage>;
}
