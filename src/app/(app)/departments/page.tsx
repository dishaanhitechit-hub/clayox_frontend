import type { Metadata } from "next";

import { CompanyPage } from "@/components/company-page";
import { DepartmentList } from "@/modules/departments/components/department-list";

export const metadata: Metadata = { title: "Departments" };

export default function Page() {
  return <CompanyPage needs={["departments.create", "departments.edit"]}><DepartmentList /></CompanyPage>;
}
