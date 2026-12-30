import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { RunningApprovals } from "@/modules/approvals/components/running";

export const metadata: Metadata = { title: "Running approvals" };

export default function Page() {
  return <CompanyPage needs={["approvals.view"]}><RunningApprovals /></CompanyPage>;
}
