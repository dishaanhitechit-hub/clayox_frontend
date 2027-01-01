import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditVoucher } from "@/modules/inventory/components/vouchers";

export const metadata: Metadata = { title: "Edit stock adjustment" };

export default async function Page({ params }: PageProps<"/stock-adjustments/[voucherId]/edit">) {
  const { voucherId } = await params;
  return <CompanyPage needs={["anywhere:stock_adjustments.view"]}><EditVoucher kind="adjustment" voucherId={voucherId} /></CompanyPage>;
}
