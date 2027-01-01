import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { MovementList } from "@/modules/inventory/components/stock";

export const metadata: Metadata = { title: "Stock movements" };

export default function Page() {
  return <CompanyPage needs={["anywhere:stock.view"]}><MovementList /></CompanyPage>;
}
