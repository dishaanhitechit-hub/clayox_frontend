import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { CategoryList } from "@/modules/products/components/groups";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <CompanyPage><CategoryList /></CompanyPage>;
}
