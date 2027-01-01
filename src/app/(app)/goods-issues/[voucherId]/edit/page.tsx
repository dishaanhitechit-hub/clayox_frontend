import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditVoucher } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Edit goods issue" };

export default async function Page({ params }: PageProps<"/goods-issues/[voucherId]/edit">) {
  const { voucherId } = await params;
  return <CompanyPage needs={["anywhere:goods_issues.view"]}><EditVoucher kind="issue" voucherId={voucherId} /></CompanyPage>;
}
