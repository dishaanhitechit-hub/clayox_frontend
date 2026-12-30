import type { ReactNode } from "react";

/** Sums under a table or a form. */
export function LineTotals({ rows, note }: {
  rows: [label: string, value: ReactNode][]; note?: ReactNode;
}) {
  return (
    <div className="border-t border-line px-4 py-4 sm:px-5">
      <dl className="ml-auto max-w-xs space-y-1">
        {rows.map(([label, value], index) => (
          <div key={label} className={index === rows.length - 1
            ? "flex justify-between gap-4 border-t border-line pt-1 font-bold" : "flex justify-between gap-4"}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-2 text-right text-sm text-muted">{note}</p>}
    </div>
  );
}
