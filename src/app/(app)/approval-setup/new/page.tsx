import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewWorkflow } from "@/modules/approvals/components/workflow-form";

export const metadata: Metadata = { title: "Add workflow" };

export default function Page() {
  return <CompanyPage needs={["approvals.configure"]}><NewWorkflow /></CompanyPage>;
}
