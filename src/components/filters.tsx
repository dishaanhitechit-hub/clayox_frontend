"use client";

import { Combobox } from "@/components/combobox";
import { useCompany } from "@/contexts/company-context";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { getProject, projectOptions } from "@/modules/projects/api";
import type { Option } from "@/types/common";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The address can be typed by hand, so only values that make sense are sent. */
export const idOrEmpty = (value: string) => (UUID.test(value) ? value : "");
export const oneOf = (values: readonly string[], value: string) =>
  (values.includes(value) ? value : "");

export function SelectFilter({ label, all, options, value, onChange }: {
  label: string; all: string; options: Option[]; value: string; onChange: (value: string) => void;
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}
      className="min-h-10 max-w-full rounded-md border border-line bg-input hover:border-field px-3 text-sm lg:min-h-9">
      <option value="">{all}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}

export function CheckFilter({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} className="size-4 accent-brand"
        onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

export function ProjectFilter({ value, onChange }: {
  value: string; onChange: (id: string) => void;
}) {
  const { company } = useCompany();
  const { data, isError } = useCompanyQuery(
    "projects", ["one", value], (id) => getProject(id, value), { enabled: value !== "" },
  );
  const label = data?.name ?? (isError ? "Unknown project" : "…");
  return (
    <div className="min-w-48 grow text-sm sm:max-w-60">
      <Combobox label="Project" placeholder="All projects" clearable
        source={[company.id, "projects"]} load={(q) => projectOptions(company.id, q)}
        value={value ? { value, label } : null}
        onChange={(option) => onChange(option?.value ?? "")} />
    </div>
  );
}
