import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { StoreList } from "@/modules/inventory/components/lists";

export const metadata: Metadata = { title: "Stores" };

export default function Page() {
  return <CompanyPage><StoreList /></CompanyPage>;
}
