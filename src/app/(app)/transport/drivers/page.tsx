import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DriverList } from "@/modules/inventory/components/lists";

export const metadata: Metadata = { title: "Drivers" };

export default function Page() {
  return <CompanyPage><DriverList /></CompanyPage>;
}
