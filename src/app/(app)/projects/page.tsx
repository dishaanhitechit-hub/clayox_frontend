import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { ProjectList } from "@/modules/projects/components/project-list";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <CompanyPage><ProjectList /></CompanyPage>;
}
