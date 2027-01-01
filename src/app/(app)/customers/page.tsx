import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { CustomerList } from "@/modules/inventory/components/lists";

export const metadata: Metadata = { title: "Customers" };

export default function Page() {
  return <CompanyPage needs={["customers.view"]}><CustomerList /></CompanyPage>;
}
