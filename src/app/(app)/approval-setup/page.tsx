import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { WorkflowList } from "@/modules/approvals/components/workflow-list";

export const metadata: Metadata = { title: "Approval setup" };

export default function Page() {
  return <CompanyPage needs={["approvals.view"]}><WorkflowList /></CompanyPage>;
}
