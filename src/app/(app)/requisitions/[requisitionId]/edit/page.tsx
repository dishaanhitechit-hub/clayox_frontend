import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditRequisition } from "@/modules/requisitions/components/requisition-form";

export const metadata: Metadata = { title: "Edit requisition" };

export default async function Page({ params }: PageProps<"/requisitions/[requisitionId]/edit">) {
  const { requisitionId } = await params;
  return <CompanyPage needs={["anywhere:requisitions.view"]}><EditRequisition requisitionId={requisitionId} /></CompanyPage>;
}
