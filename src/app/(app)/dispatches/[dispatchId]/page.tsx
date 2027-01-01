import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DispatchDetail } from "@/modules/inventory/components/dispatches";

export const metadata: Metadata = { title: "Dispatch" };

export default async function Page({ params }: PageProps<"/dispatches/[dispatchId]">) {
  const { dispatchId } = await params;
  return <CompanyPage needs={["anywhere:dispatches.view"]}><DispatchDetail dispatchId={dispatchId} /></CompanyPage>;
}
