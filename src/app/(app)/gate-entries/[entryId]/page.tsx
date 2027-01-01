import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { GateDetail } from "@/modules/inventory/components/gate";

export const metadata: Metadata = { title: "Gate entry" };

export default async function Page({ params }: PageProps<"/gate-entries/[entryId]">) {
  const { entryId } = await params;
  return <CompanyPage needs={["anywhere:gate_entries.view"]}><GateDetail entryId={entryId} /></CompanyPage>;
}
