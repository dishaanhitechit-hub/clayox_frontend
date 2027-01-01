import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { VoucherDetail } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Goods issue" };

export default async function Page({ params }: PageProps<"/goods-issues/[voucherId]">) {
  const { voucherId } = await params;
  return <CompanyPage needs={["anywhere:goods_issues.view"]}><VoucherDetail kind="issue" voucherId={voucherId} /></CompanyPage>;
}
