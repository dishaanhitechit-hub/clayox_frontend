import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { UnitList } from "@/modules/products/components/groups";

export const metadata: Metadata = { title: "Units" };

export default function Page() {
  return <CompanyPage><UnitList /></CompanyPage>;
}
