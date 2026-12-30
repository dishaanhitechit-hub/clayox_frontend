"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { ComboboxField, SelectField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { areaKey } from "@/hooks/use-company-data";
import { getSettings, type CompanySettings } from "@/modules/companies/api";
import { useSettings, useUpdateSettings } from "@/modules/companies/hooks";
import { settingsSchema } from "@/modules/companies/schemas";
import type { Option } from "@/types/common";

const MONTHS: Option[] = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2026, index, 1)),
}));

const currencyName = new Intl.DisplayNames("en", { type: "currency" });
const currencyOption = (code: string): Option =>
  ({ value: code, label: `${code} – ${currencyName.of(code) ?? code}` });
const timezoneOption = (zone: string): Option =>
  ({ value: zone, label: zone.replaceAll("_", " ") });

/** Some browsers list India only under its old name. */
const EXTRA_ZONES = ["Asia/Kolkata", "UTC"];

function search(options: Option[], text: string): Option[] {
  const wanted = text.toLowerCase().replaceAll("_", " ");
  return options.filter((option) => option.label.toLowerCase().includes(wanted)).slice(0, 100);
}

const loadCurrencies = async (text: string) =>
  search(Intl.supportedValuesOf("currency").map(currencyOption), text);
const loadTimezones = async (text: string) => search(
  [...new Set([...EXTRA_ZONES, ...Intl.supportedValuesOf("timeZone")])].map(timezoneOption), text,
);

export function Settings() {
  const { company } = useCompany();
  const client = useQueryClient();
  const query = useSettings();
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const reload = () => client.fetchQuery({
    queryKey: areaKey(company.id, "settings"),
    queryFn: () => getSettings(company.id),
    staleTime: 0,
  });
  return (
    <>
      <PageHeader title="Settings" description={company.name} />
      <Section>
        <div className="max-w-lg p-4 sm:p-5">
          <EditingVersion record={query.data} reload={reload}>
            {(version, onReload) => (
              <SettingsForm settings={version} onReload={onReload} onSaved={onReload} />
            )}
          </EditingVersion>
        </div>
      </Section>
    </>
  );
}

function SettingsForm({ settings, onReload, onSaved }: {
  settings: CompanySettings; onReload: () => Promise<void>; onSaved: () => Promise<void>;
}) {
  const update = useUpdateSettings();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      currency: settings.currency, timezone: settings.timezone,
      financial_year_start_month: String(settings.financial_year_start_month),
      document_number_format: settings.document_number_format,
    },
  });
  return (
    <Form form={form} submit="Save settings" onReload={onReload}
      onSubmit={async (values) => {
        await update.mutateAsync({ ...values, row_version: settings.row_version });
        toast.done("Settings saved.");
        await onSaved(); // the form stays open, so it continues from the new version
      }}>
      <ComboboxField control={form.control} name="currency" label="Currency"
        source={["currencies"]} load={loadCurrencies} selected={currencyOption(settings.currency)} />
      <ComboboxField control={form.control} name="timezone" label="Time zone"
        source={["timezones"]} load={loadTimezones} selected={timezoneOption(settings.timezone)} />
      <SelectField control={form.control} name="financial_year_start_month"
        label="Financial year starts in" options={MONTHS}
        hint="Document numbers start again at 1 in this month." />
      <TextField control={form.control} name="document_number_format" label="Document number format"
        maxLength={100}
        hint={"Use {TYPE}, {PROJECT}, {FY} and {SEQ} once each, with / or - between them. "
          + "{TYPE}/{PROJECT}/{FY}/{SEQ} gives REQ/KOL01/26-27/0001. "
          + "Numbers already given do not change."} />
    </Form>
  );
}
