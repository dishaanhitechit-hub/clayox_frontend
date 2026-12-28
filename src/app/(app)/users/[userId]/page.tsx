import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { UserDetail } from "@/modules/users/components/user-detail";

export const metadata: Metadata = { title: "User" };

export default async function Page({ params }: PageProps<"/users/[userId]">) {
  const { userId } = await params;
  return <CompanyPage needs={["users.view"]}><UserDetail userId={userId} /></CompanyPage>;
}
