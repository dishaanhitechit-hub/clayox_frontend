import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewGateEntry } from "@/modules/inventory/components/gate";

export const metadata: Metadata = { title: "Add gate entry" };

export default function Page() {
  return <CompanyPage needs={["anywhere:gate_entries.create"]}><NewGateEntry /></CompanyPage>;
}
