import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { NewDispatch } from "@/modules/inventory/components/dispatches";

export const metadata: Metadata = { title: "Add dispatch" };

export default function Page() {
  return <CompanyPage needs={["anywhere:dispatches.create"]}><NewDispatch /></CompanyPage>;
}
