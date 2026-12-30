import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DocumentList } from "@/modules/documents/components/document-list";

export const metadata: Metadata = { title: "Documents" };

export default function Page() {
  return <CompanyPage><DocumentList /></CompanyPage>;
}
