import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewVoucher } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Add goods issue" };

export default function Page() {
  return <CompanyPage needs={["anywhere:goods_issues.create"]}><NewVoucher kind="issue" /></CompanyPage>;
}
