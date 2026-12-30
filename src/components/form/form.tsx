"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/states";
import { showApiError, type ErrorRules, type FormProblem } from "@/lib/form-errors";

interface Props<T extends FieldValues, C, O extends FieldValues> {
  form: UseFormReturn<T, C, O>;
  /** Rejecting shows the reason here, next to the right fields. */
  onSubmit: (values: O) => Promise<unknown>;
  submit: string;
  onCancel?: () => void;
  cancelLabel?: string;
  /** Loads the latest version after someone else changed the record. */
  onReload?: () => Promise<unknown>;
  codes?: ErrorRules["codes"];
  outdated?: ErrorRules["outdated"];
  /** For what cannot be taken back. */
  danger?: boolean;
  wideButton?: boolean;
  /** Something else has to happen first; the form says what. */
  blocked?: boolean;
  children: ReactNode;
}

export function Form<T extends FieldValues, C, O extends FieldValues>({
  form, onSubmit, submit, onCancel, cancelLabel = "Cancel", onReload, codes, outdated, danger, wideButton, blocked, children,
}: Props<T, C, O>) {
  const [problem, setProblem] = useState<FormProblem | null>(null);
  const [reloading, setReloading] = useState(false);

  const send = form.handleSubmit(async (values) => {
    setProblem(null);
    try {
      await onSubmit(values);
    } catch (error) {
      setProblem(showApiError(error, form, { versioned: onReload !== undefined, codes, outdated }));
    }
  });

  async function reload() {
    setReloading(true);
    try {
      await onReload?.();
      setProblem(null);
    } catch (error) {
      setProblem(showApiError(error, form));
    } finally {
      setReloading(false);
    }
  }

  return (
    <form noValidate className="space-y-4"
      onSubmit={(event) => {
        event.stopPropagation(); // a dialog's form can sit inside another form in React's tree
        void send(event);
      }}>
      {problem && (
        <Alert tone={problem.outdated ? "warn" : "danger"}>
          <p className="whitespace-pre-line">{problem.message}</p>
          {problem.reference && <p>Reference: {problem.reference}</p>}
          {problem.outdated && (
            <Button className="mt-2" busy={reloading} onClick={reload}>Reload</Button>
          )}
        </Alert>
      )}
      {children}
      <div className="flex flex-wrap justify-end gap-2 pt-1">
        {onCancel && <Button onClick={onCancel}>{cancelLabel}</Button>}
        <Button type="submit" look={danger ? "danger" : "primary"} busy={form.formState.isSubmitting}
          disabled={problem?.outdated || blocked} className={wideButton ? "w-full" : undefined}>
          {submit}
        </Button>
      </div>
    </form>
  );
}

/**
 * Keeps the version of a record that the person started editing. A refresh in
 * the background must not change it: saving would then silently overwrite what
 * someone else wrote. Only Reload replaces it, and starts the form again.
 */
export function EditingVersion<T extends { row_version: number }>({ record, reload, children }: {
  record: T;
  reload: () => Promise<T>;
  children: (record: T, onReload: () => Promise<void>) => ReactNode;
}) {
  const [version, setVersion] = useState(record);
  return (
    <Fragment key={version.row_version}>
      {children(version, async () => setVersion(await reload()))}
    </Fragment>
  );
}
