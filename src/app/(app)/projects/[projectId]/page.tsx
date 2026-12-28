import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { ProjectDetail } from "@/modules/projects/components/project-detail";

export const metadata: Metadata = { title: "Project" };

export default async function Page({ params }: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  return <CompanyPage><ProjectDetail projectId={projectId} /></CompanyPage>;
}
