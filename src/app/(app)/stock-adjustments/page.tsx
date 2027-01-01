import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { VoucherList } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Stock adjustments" };

export default function Page() {
  return <CompanyPage needs={["anywhere:stock_adjustments.view"]}><VoucherList kind="adjustment" /></CompanyPage>;
}
