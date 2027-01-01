import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { GateList } from "@/modules/inventory/components/gate";

export const metadata: Metadata = { title: "Gate inward" };

export default function Page() {
  return <CompanyPage needs={["anywhere:gate_entries.view"]}><GateList /></CompanyPage>;
}
