import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DispatchList } from "@/modules/inventory/components/dispatches";

export const metadata: Metadata = { title: "Dispatches" };

export default function Page() {
  return <CompanyPage needs={["anywhere:dispatches.view"]}><DispatchList /></CompanyPage>;
}
