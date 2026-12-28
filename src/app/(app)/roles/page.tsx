import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { RoleList } from "@/modules/roles/components/role-list";

export const metadata: Metadata = { title: "Roles" };

export default function Page() {
  return <CompanyPage needs={["company-admin"]}><RoleList /></CompanyPage>;
}
