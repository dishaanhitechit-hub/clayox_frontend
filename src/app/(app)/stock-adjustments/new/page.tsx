import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewVoucher } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Add stock adjustment" };

export default function Page() {
  return <CompanyPage needs={["anywhere:stock_adjustments.create"]}><NewVoucher kind="adjustment" /></CompanyPage>;
}
