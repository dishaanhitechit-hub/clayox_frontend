import type { Metadata } from "next";

import { SuperAdminPage } from "@/components/company-page";
import { CompanyList } from "@/modules/companies/components/company-list";

export const metadata: Metadata = { title: "Companies" };

export default function Page() {
  return <SuperAdminPage><CompanyList /></SuperAdminPage>;
}
