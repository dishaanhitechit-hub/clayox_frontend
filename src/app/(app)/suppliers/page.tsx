import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { SupplierList } from "@/modules/suppliers/components/supplier-list";

export const metadata: Metadata = { title: "Suppliers" };

export default function Page() {
  return <CompanyPage needs={["suppliers.view"]}><SupplierList /></CompanyPage>;
}
