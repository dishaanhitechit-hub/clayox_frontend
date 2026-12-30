import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { WorkflowDetail } from "@/modules/approvals/components/workflow-detail";

export const metadata: Metadata = { title: "Workflow" };

export default async function Page({ params }: PageProps<"/approval-setup/[workflowId]">) {
  const { workflowId } = await params;
  return <CompanyPage needs={["approvals.view"]}><WorkflowDetail workflowId={workflowId} /></CompanyPage>;
}
