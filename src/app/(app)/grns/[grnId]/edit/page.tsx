import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditGrn } from "@/modules/inventory/components/grns";

export const metadata: Metadata = { title: "Edit goods receipt" };

export default async function Page({ params }: PageProps<"/grns/[grnId]/edit">) {
  const { grnId } = await params;
  return <CompanyPage needs={["anywhere:grns.view"]}><EditGrn grnId={grnId} /></CompanyPage>;
}
