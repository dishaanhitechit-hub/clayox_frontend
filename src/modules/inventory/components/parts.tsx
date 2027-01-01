"use client";

/** What the screens about stock, trucks and stores share. */
import { Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import type { Column } from "@/components/data-table";
import { Combobox } from "@/components/combobox";
import { Button, ButtonLink } from "@/components/ui/button";
import { MoreMenu } from "@/components/ui/more-menu";
import { ErrorState, Loading, NoAccess } from "@/components/ui/states";
import { EditingVersion } from "@/components/form/form";
import { PageHeader } from "@/components/ui/section";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { ActionDialog, type ActionLook } from "@/modules/documents/components/action-dialog";
import { DocumentStatus } from "@/modules/documents/components/document-status";
import type { DocumentRecord, DocumentRow } from "@/modules/documents/api";
import { documentHref } from "@/modules/documents/wording";
import type { ActInput, Line, Truck } from "@/modules/inventory/api";
import type { Option } from "@/types/common";
import { formatDate, formatNumber } from "@/utils/format";
import { saveFile } from "@/utils/save-file";

export const kg = (value: string | null | undefined) => (value ? `${formatNumber(value)} kg` : "—");
export const Numbers = ({ children }: { children: ReactNode }) =>
  <span className="tabular-nums">{children}</span>;

/** First and last column of every list of documents. */
export const numberColumn = <T extends { document: DocumentRow }>(
  header: string, below: (row: T) => ReactNode,
): Column<T> => ({
  header, cell: (row) => (
    <>
      <Link href={documentHref(row.document.doc_type, row.document.id)} className="font-medium break-words hover:underline">
        {row.document.doc_number}
      </Link>
      <span className="block text-sm break-words text-muted">{below(row)}</span>
    </>
  ),
});
export const createdColumn = <T extends { document: DocumentRow }>(): Column<T> => (
  { header: "Created", wide: true, cell: (row) => formatDate(row.document.created_at) });
export const statusColumn = <T extends { document: DocumentRow }>(): Column<T> => (
  { header: "Status", align: "right", cell: (row) => <DocumentStatus status={row.document.status} /> });

export const lineColumns = <T extends Line>(): Column<T>[] => [
  {
    header: "Product", cell: (item) => (
      <>
        <span className="font-medium">{item.product_name}</span>
        <span className="block text-sm text-muted">{item.product_code}</span>
      </>
    ),
  },
  {
    header: "Quantity", align: "right",
    cell: (item) => <Numbers>{formatNumber(item.quantity)} {item.unit_code}</Numbers>,
  },
  { header: "Weight", align: "right", cell: (item) => <Numbers>{kg(item.weight_kg)}</Numbers> },
];

export const truckDetails = (row: Truck): [string, ReactNode][] => [
  ["Truck", [row.vehicle.number, row.vehicle.kind].filter(Boolean).join(" · ")],
  ["Driver", row.driver?.name], ["Transporter", row.transporter?.name],
  ["Loaded truck", row.gross_kg && kg(row.gross_kg)],
  ["Empty truck", row.tare_kg && kg(row.tare_kg)],
  ["Net weight", row.net_kg && kg(row.net_kg)],
];

export function RowHeader({ title, onRemove }: { title: string; onRemove?: () => void }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h3 className="font-medium">{title}</h3>
      {onRemove && (
        <Button look="quiet" onClick={onRemove} aria-label={`Remove ${title.toLowerCase()}`}
          icon={<Trash2 className="size-4" aria-hidden />}>Remove</Button>
      )}
    </div>
  );
}

/** A filter with a list from the API. The name is known only after picking it here. */
export function PickFilter({ label, value, name, load, onChange }: {
  label: string; value: string; name: string;
  load: (companyId: string, q: string) => Promise<Option[]>; onChange: (id: string) => void;
}) {
  const { company } = useCompany();
  const [picked, setPicked] = useState<Option | null>(null);
  return (
    <div className="min-w-48 grow text-sm sm:max-w-60">
      <Combobox label={label} placeholder={`All ${name}`} clearable
        source={[company.id, "filter", name]} load={(q) => load(company.id, q)}
        value={value ? (picked?.value === value ? picked : { value, label: "Chosen" }) : null}
        onChange={(option) => { setPicked(option); onChange(option?.value ?? ""); }} />
    </div>
  );
}

export function DayFilter({ label, value, onChange }: {
  label: string; value: string; onChange: (day: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <input type="date" value={value} onChange={(event) => onChange(event.target.value)}
        className="min-h-10 rounded-md border border-line bg-input hover:border-field px-3 lg:min-h-9" />
    </label>
  );
}
export const dayOrEmpty = (value: string) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "");

export function DownloadButton({ name, load, busy }: {
  name: string; load: () => Promise<Blob>; busy: boolean;
}) {
  const toast = useToast();
  return (
    <Button busy={busy} icon={<Download className="size-4" aria-hidden />}
      onClick={async () => {
        try {
          saveFile(await load(), `${name}.csv`);
        } catch (error) {
          toast.failed(error);
        }
      }}>Download for Excel</Button>
  );
}

/** The buttons of a draft, and the question before each of them. */
export function useActions(
  document: DocumentRecord, act: (input: ActInput) => Promise<unknown>,
  looks: Record<ActInput["action"], ActionLook>,
) {
  const [asking, setAsking] = useState<{ action: ActInput["action"]; version: number } | null>(null);
  const may = (action: string) => document.available_actions.includes(action);
  const ask = (action: ActInput["action"]) =>
    setAsking({ action, version: document.row_version });
  return {
    may,
    buttons: <>
      {may("edit") && (
        <ButtonLink href={`${documentHref(document.doc_type, document.id)}/edit`}>Edit</ButtonLink>
      )}
      {may("confirm") && (
        <Button look="primary" onClick={() => ask("confirm")}>{looks.confirm.submit}</Button>
      )}
    </>,
    menu: <MoreMenu items={[
      may("cancel") && { label: looks.cancel.submit, onClick: () => ask("cancel") }]} />,
    dialog: asking && (
      <ActionDialog look={looks[asking.action]} onClose={() => setAsking(null)}
        run={(remarks) => act({ action: asking.action, row_version: asking.version, remarks })} />
    ),
  };
}

type Query<T> = { data?: T; isError: boolean; error: unknown; refetch: () => unknown };

export function WithRecord<T>({ query, children }: {
  query: Query<T>; children: (record: T) => ReactNode;
}) {
  if (query.data) return children(query.data);
  return query.isError
    ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
}

/** An edit page. It keeps the version that was opened, see EditingVersion. */
export function EditPage<T extends { document: DocumentRecord }>({ query, reload, children }: {
  query: Query<T>; reload: () => Promise<T>;
  children: (record: T & { row_version: number }, onReload: () => Promise<void>) => ReactNode;
}) {
  const versioned = (row: T) => ({ ...row, row_version: row.document.row_version });
  return (
    <WithRecord query={query}>
      {(record) => (record.document.available_actions.includes("edit") ? (
        <>
          <PageHeader title={`Edit ${record.document.doc_number}`} />
          <EditingVersion record={versioned(record)}
            reload={async () => versioned(await reload())}>{children}</EditingVersion>
        </>
      ) : <NoAccess />)}
    </WithRecord>
  );
}
