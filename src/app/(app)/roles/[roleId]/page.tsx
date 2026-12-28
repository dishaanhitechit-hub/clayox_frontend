import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { RoleEditor } from "@/modules/roles/components/role-editor";

export const metadata: Metadata = { title: "Role" };

export default async function Page({ params }: PageProps<"/roles/[roleId]">) {
  const { roleId } = await params;
  return <CompanyPage needs={["company-admin"]}><RoleEditor roleId={roleId} /></CompanyPage>;
}
