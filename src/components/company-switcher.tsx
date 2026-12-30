"use client";

import { useRouter } from "next/navigation";

import { Combobox } from "@/components/combobox";
import { useMe } from "@/contexts/auth-context";
import { useCompanyState, type CompanyChoice } from "@/contexts/company-context";
import { api, page } from "@/services/api";
import type { Option } from "@/types/common";

type CompanyOption = Option & { company?: CompanyChoice };

const toOption = (company: CompanyChoice): CompanyOption =>
  ({ value: company.id, label: company.name, hint: company.code, company });

export function CompanySwitcher({ onChosen }: { onChosen?: () => void }) {
  const me = useMe();
  const router = useRouter();
  const { company, choose } = useCompanyState();

  async function load(text: string): Promise<CompanyOption[]> {
    if (!me.is_super_admin) {
      const wanted = text.toLowerCase();
      return me.companies.filter(({ name, code }) =>
        `${name} ${code}`.toLowerCase().includes(wanted)).map(toOption);
    }
    // A Super Admin can work in every company, also in inactive ones.
    const { rows } = await page<CompanyChoice & { is_active: boolean }>(
      api.GET("/api/companies", { params: { query: { q: text || undefined } } }),
    );
    return rows.map((row) => ({
      ...toOption(row), hint: row.is_active ? row.code : `${row.code} · inactive`,
    }));
  }

  if (!me.is_super_admin && me.companies.length < 2) {
    return <p className="truncate px-3 text-muted">{company?.name ?? "No company"}</p>;
  }
  return (
    <div className="[--color-muted:#48453d]">
    <Combobox label="Company" placeholder="Choose a company…"
      source={["switcher", me.companies.map((item) => item.id).join()]} load={load}
      value={company && toOption(company)}
      onChange={(option: CompanyOption | null) => {
        if (!option?.company || option.value === company?.id) return;
        choose(option.company);
        onChosen?.();
        router.push("/"); // the record on screen belongs to the old company
      }} />
    </div>
  );
}
