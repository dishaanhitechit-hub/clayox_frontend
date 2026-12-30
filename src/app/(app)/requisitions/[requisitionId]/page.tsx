import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { RequisitionDetail } from "@/modules/requisitions/components/requisition-detail";

export const metadata: Metadata = { title: "Requisition" };

export default async function Page({ params }: PageProps<"/requisitions/[requisitionId]">) {
  const { requisitionId } = await params;
  return <CompanyPage needs={["anywhere:requisitions.view"]}><RequisitionDetail requisitionId={requisitionId} /></CompanyPage>;
}
