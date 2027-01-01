import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditGateEntry } from "@/modules/inventory/components/gate";

export const metadata: Metadata = { title: "Edit gate entry" };

export default async function Page({ params }: PageProps<"/gate-entries/[entryId]/edit">) {
  const { entryId } = await params;
  return <CompanyPage needs={["anywhere:gate_entries.view"]}><EditGateEntry entryId={entryId} /></CompanyPage>;
}
