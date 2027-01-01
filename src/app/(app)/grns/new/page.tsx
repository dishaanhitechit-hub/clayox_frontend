import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewGrn } from "@/modules/inventory/components/grns";

export const metadata: Metadata = { title: "Add goods receipt" };

export default function Page() {
  return <CompanyPage needs={["anywhere:grns.create"]}><NewGrn /></CompanyPage>;
}
