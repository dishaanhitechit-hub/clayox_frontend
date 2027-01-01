import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { VoucherList } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Goods issues" };

export default function Page() {
  return <CompanyPage needs={["anywhere:goods_issues.view"]}><VoucherList kind="issue" /></CompanyPage>;
}
