import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { Delegations } from "@/modules/approvals/components/delegations";

export const metadata: Metadata = { title: "Cover while away" };

export default function Page() {
  return <CompanyPage><Delegations /></CompanyPage>;
}
