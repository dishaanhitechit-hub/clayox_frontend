import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { ProductList } from "@/modules/products/components/product-list";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <CompanyPage><ProductList /></CompanyPage>;
}
