"use client";

import { ErrorState, Loading } from "@/components/ui/states";
import type { PermissionModule } from "@/modules/roles/api";
import { usePermissionCatalogue } from "@/modules/roles/hooks";

/** Everything comes from the API, so new modules appear here by themselves. */
export function PermissionPicker({ value, onChange, error }: {
  value: string[]; onChange: (keys: string[]) => void; error?: string;
}) {
  const query = usePermissionCatalogue();
  const chosen = new Set(value);

  function set(keys: string[], on: boolean) {
    const next = new Set(chosen);
    keys.forEach((key) => (on ? next.add(key) : next.delete(key)));
    onChange([...next]);
  }

  return (
    <div>
      <p className="text-sm font-semibold">Permissions</p>
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      {query.isPending && <Loading />}
      {query.isError && !query.data && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      <div className="mt-2 divide-y divide-line rounded-md border border-line">
        {query.data?.map((module) => (
          <Module key={module.module} module={module} chosen={chosen} onSet={set} />
        ))}
      </div>
    </div>
  );
}

function Module({ module, chosen, onSet }: {
  module: PermissionModule; chosen: Set<string>; onSet: (keys: string[], on: boolean) => void;
}) {
  const keys = module.permissions.map((item) => item.key);
  const count = keys.filter((key) => chosen.has(key)).length;
  return (
    <fieldset className="px-4 py-3">
      <legend className="sr-only">{module.label}</legend>
      <label className="flex items-center gap-2.5 font-semibold">
        <input type="checkbox" className="size-4 accent-brand" checked={count === keys.length}
          aria-label={`Everything in ${module.label}`}
          ref={(box) => { if (box) box.indeterminate = count > 0 && count < keys.length; }}
          onChange={(event) => onSet(keys, event.target.checked)} />
        {module.label}
      </label>
      {!module.by_project && (
        <p className="ml-6.5 text-sm text-muted">
          Counts only when the role is given for the whole company, not for one project.
        </p>
      )}
      <div className="mt-2 ml-6.5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {module.permissions.map(({ key, description }) => (
          <label key={key} className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 accent-brand" checked={chosen.has(key)}
              onChange={(event) => onSet([key], event.target.checked)} />
            {description}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
