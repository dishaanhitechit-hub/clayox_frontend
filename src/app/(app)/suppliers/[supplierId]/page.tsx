import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { SupplierDetail } from "@/modules/suppliers/components/supplier-detail";

export const metadata: Metadata = { title: "Supplier" };

export default async function Page({ params }: PageProps<"/suppliers/[supplierId]">) {
  const { supplierId } = await params;
  return <CompanyPage needs={["suppliers.view"]}><SupplierDetail supplierId={supplierId} /></CompanyPage>;
}
