import { words } from "@/modules/documents/wording";

/** Shows saved content of any type of document, without knowing its fields. */
export function Content({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return (
      <ol className="space-y-2">
        {value.map((item: unknown, index) => (
          <li key={index} className="flex gap-2">
            <span className="shrink-0 text-muted tabular-nums">{index + 1}.</span>
            <div className="min-w-0 grow"><Content value={item} /></div>
          </li>
        ))}
      </ol>
    );
  }
  if (typeof value === "object") {
    // The ID of a row only matches it between versions.
    const fields = Object.entries(value).filter(([name]) => name !== "id");
    if (fields.length === 0) return "—";
    return (
      <dl className="space-y-1">
        {fields.map(([name, item]) => (
          <div key={name} className={isGroup(item) ? undefined : "flex flex-wrap gap-x-2"}>
            <dt className="text-muted">{words(name)}</dt>
            <dd className={isGroup(item) ? "mt-1 pl-3" : "min-w-0 break-words whitespace-pre-line"}>
              <Content value={item} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return <span className="break-words whitespace-pre-line">{String(value)}</span>;
}

function isGroup(value: unknown): boolean {
  return typeof value === "object" && value !== null && Object.keys(value).length > 0;
}
