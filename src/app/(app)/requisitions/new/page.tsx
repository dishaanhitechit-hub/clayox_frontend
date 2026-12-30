import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewRequisition } from "@/modules/requisitions/components/requisition-form";

export const metadata: Metadata = { title: "Add requisition" };

export default function Page() {
  return <CompanyPage needs={["anywhere:requisitions.create"]}><NewRequisition /></CompanyPage>;
}
