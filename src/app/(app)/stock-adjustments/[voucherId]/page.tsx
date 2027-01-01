import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { VoucherDetail } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Stock adjustment" };

export default async function Page({ params }: PageProps<"/stock-adjustments/[voucherId]">) {
  const { voucherId } = await params;
  return <CompanyPage needs={["anywhere:stock_adjustments.view"]}><VoucherDetail kind="adjustment" voucherId={voucherId} /></CompanyPage>;
}
