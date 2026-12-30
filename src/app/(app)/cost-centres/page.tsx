import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { CostCentreList } from "@/modules/cost-centres/components/cost-centre-list";

export const metadata: Metadata = { title: "CC codes" };

export default function Page() {
  return <CompanyPage><CostCentreList /></CompanyPage>;
}
