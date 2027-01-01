import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { StockList } from "@/modules/inventory/components/stock";

export const metadata: Metadata = { title: "Stock" };

export default function Page() {
  return <CompanyPage needs={["anywhere:stock.view"]}><StockList /></CompanyPage>;
}
