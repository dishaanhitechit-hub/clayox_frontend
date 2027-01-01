import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { GrnList } from "@/modules/inventory/components/grns";

export const metadata: Metadata = { title: "Goods receipts" };

export default function Page() {
  return <CompanyPage needs={["anywhere:grns.view"]}><GrnList /></CompanyPage>;
}
