import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DocumentDetail } from "@/modules/documents/components/document-detail";

export const metadata: Metadata = { title: "Document" };

export default async function Page({ params }: PageProps<"/documents/[documentId]">) {
  const { documentId } = await params;
  return <CompanyPage><DocumentDetail documentId={documentId} /></CompanyPage>;
}
