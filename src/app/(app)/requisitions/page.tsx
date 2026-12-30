import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { RequisitionList } from "@/modules/requisitions/components/requisition-list";

export const metadata: Metadata = { title: "Requisitions" };

export default function Page() {
  return <CompanyPage needs={["anywhere:requisitions.view"]}><RequisitionList /></CompanyPage>;
}
