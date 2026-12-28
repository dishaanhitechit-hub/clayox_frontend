import type { Metadata } from "next";

import { SuperAdminPage } from "@/components/company-page";
import { CompanyDetail } from "@/modules/companies/components/company-detail";

export const metadata: Metadata = { title: "Company" };

export default async function Page({ params }: PageProps<"/companies/[companyId]">) {
  const { companyId } = await params;
  return <SuperAdminPage><CompanyDetail companyId={companyId} /></SuperAdminPage>;
}
