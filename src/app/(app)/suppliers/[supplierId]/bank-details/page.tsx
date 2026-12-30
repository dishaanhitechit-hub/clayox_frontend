import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { BankDetails } from "@/modules/suppliers/components/bank-details";

export const metadata: Metadata = { title: "Bank details" };

export default async function Page({ params }: PageProps<"/suppliers/[supplierId]/bank-details">) {
  const { supplierId } = await params;
  return <CompanyPage needs={["suppliers.configure"]}><BankDetails supplierId={supplierId} /></CompanyPage>;
}
