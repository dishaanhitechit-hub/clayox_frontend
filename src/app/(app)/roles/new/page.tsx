import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewRole } from "@/modules/roles/components/role-editor";

export const metadata: Metadata = { title: "Add role" };

export default function Page() {
  return <CompanyPage needs={["company-admin"]}><NewRole /></CompanyPage>;
}
