import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { UserList } from "@/modules/users/components/user-list";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <CompanyPage needs={["users.view"]}><UserList /></CompanyPage>;
}
