import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { GrnDetail } from "@/modules/inventory/components/grns";

export const metadata: Metadata = { title: "Goods receipt" };

export default async function Page({ params }: PageProps<"/grns/[grnId]">) {
  const { grnId } = await params;
  return <CompanyPage needs={["anywhere:grns.view"]}><GrnDetail grnId={grnId} /></CompanyPage>;
}
