import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { TransporterList } from "@/modules/inventory/components/lists";

export const metadata: Metadata = { title: "Transporters" };

export default function Page() {
  return <CompanyPage><TransporterList /></CompanyPage>;
}
