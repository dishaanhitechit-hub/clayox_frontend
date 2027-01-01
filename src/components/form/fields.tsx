"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { Combobox } from "@/components/combobox";
import { cx } from "@/lib/cx";
import type { Option } from "@/types/common";

interface Common<T extends FieldValues> {
  // The third type (the checked values) does not matter to a field.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, any, any>;
  name: FieldPath<T>;
  label: string;
  hint?: ReactNode;
  /** Only marks the label. The rule itself is in the form's schema. */
  optional?: boolean;
}

const INPUT = "min-h-10 w-full rounded-md border border-line bg-input hover:border-field px-3 py-1.5 lg:min-h-9 "
  + "placeholder:text-muted aria-invalid:border-danger disabled:bg-canvas disabled:text-muted";

function Frame({ id, label, hint, error, optional, children }: {
  id: string; label: string; hint?: ReactNode; error?: string; optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}{optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

function useField<T extends FieldValues>({ control, name, hint }: Common<T>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  const describedBy = cx(hint && `${id}-hint`, error && `${id}-error`) || undefined;
  return { id, field, error, describedBy, aria: {
    id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy,
  } };
}

type InputProps = Pick<ComponentProps<"input">,
  "type" | "autoComplete" | "inputMode" | "placeholder" | "maxLength"> & {
    /** Where the cursor starts when a dialog opens. */
    autoFocus?: boolean;
  };

export function TextField<T extends FieldValues>({
  type = "text", autoComplete = "off", inputMode, placeholder, maxLength, autoFocus, ...common
}: Common<T> & InputProps) {
  const { id, field, error, aria } = useField(common);
  return (
    <Frame id={id} error={error} {...common}>
      <input {...field} {...aria} type={type} autoComplete={autoComplete} inputMode={inputMode}
        placeholder={placeholder} maxLength={maxLength} className={INPUT}
        data-autofocus={autoFocus || undefined} />
    </Frame>
  );
}

export function PasswordField<T extends FieldValues>({ autoComplete, ...common }:
  Common<T> & { autoComplete: "current-password" | "new-password" }) {
  const { id, field, error, aria } = useField(common);
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <Frame id={id} error={error} {...common}>
      <div className="relative">
        <input {...field} {...aria} type={shown ? "text" : "password"} autoComplete={autoComplete}
          className={cx(INPUT, "pr-11")} />
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown}
          aria-label={`Show ${common.label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 px-3 text-muted">
          <Icon className="size-4" aria-hidden />
        </button>
      </div>
    </Frame>
  );
}

export function TextAreaField<T extends FieldValues>({ rows = 3, autoFocus, ...common }:
  Common<T> & { rows?: number; autoFocus?: boolean }) {
  const { id, field, error, aria } = useField(common);
  return (
    <Frame id={id} error={error} {...common}>
      <textarea {...field} {...aria} rows={rows} className={INPUT}
        data-autofocus={autoFocus || undefined} />
    </Frame>
  );
}

export function SelectField<T extends FieldValues>({ options, ...common }:
  Common<T> & { options: Option[] }) {
  const { id, field, error, aria } = useField(common);
  return (
    <Frame id={id} error={error} {...common}>
      <select {...field} {...aria} className={INPUT}>
        {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </Frame>
  );
}

export function CheckboxField<T extends FieldValues>(common: Common<T>) {
  const { id, field, error, aria } = useField(common);
  const { value, ...rest } = field;
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-2.5">
        <input {...rest} {...aria} type="checkbox" checked={Boolean(value)}
          className="mt-1 size-4 accent-brand" />
        <span className="font-medium">{common.label}</span>
      </label>
      {common.hint && <p id={`${id}-hint`} className="ml-6.5 text-sm text-muted">{common.hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

/** The form holds the ID; `selected` names the one that was already chosen. */
export function ComboboxField<T extends FieldValues>({
  selected = null, source, load, placeholder, disabled, onPick, ...common
}: Common<T> & {
  selected?: Option | null;
  source: readonly unknown[];
  load: (search: string) => Promise<Option[]>;
  placeholder?: string;
  disabled?: boolean;
  /** Also gives the whole option, for example to fill in other fields. */
  onPick?: (option: Option | null) => void;
}) {
  const { id, field, error, describedBy } = useField(common);
  const [picked, setPicked] = useState<Option | null>(null);
  const known = [picked, selected].find((option) => option?.value === field.value);
  const value = field.value ? known ?? { value: field.value as string, label: "…" } : null;
  return (
    <Frame id={id} error={error} {...common}>
      <Combobox id={id} value={value} source={source} load={load} placeholder={placeholder}
        clearable={common.optional} invalid={Boolean(error)} describedBy={describedBy}
        inputRef={field.ref} onBlur={field.onBlur} disabled={disabled}
        onChange={(option) => {
          setPicked(option);
          field.onChange(option?.value ?? null);
          onPick?.(option);
        }} />
    </Frame>
  );
}
