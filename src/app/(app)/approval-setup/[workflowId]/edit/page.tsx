import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditWorkflow } from "@/modules/approvals/components/workflow-form";

export const metadata: Metadata = { title: "Edit workflow" };

export default async function Page({ params }: PageProps<"/approval-setup/[workflowId]/edit">) {
  const { workflowId } = await params;
  return <CompanyPage needs={["approvals.configure"]}><EditWorkflow workflowId={workflowId} /></CompanyPage>;
}
