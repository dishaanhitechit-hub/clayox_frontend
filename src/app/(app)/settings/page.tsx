import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { Settings } from "@/modules/companies/components/settings";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <CompanyPage needs={["company-admin"]}><Settings /></CompanyPage>;
}
