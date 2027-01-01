import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { EditDispatch } from "@/modules/inventory/components/dispatches";

export const metadata: Metadata = { title: "Edit dispatch" };

export default async function Page({ params }: PageProps<"/dispatches/[dispatchId]/edit">) {
  const { dispatchId } = await params;
  return <CompanyPage needs={["anywhere:dispatches.view"]}><EditDispatch dispatchId={dispatchId} /></CompanyPage>;
}
