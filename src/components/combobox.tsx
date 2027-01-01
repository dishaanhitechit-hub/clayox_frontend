"use client";

import {
  Combobox as Headless, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions,
} from "@headlessui/react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import { useDebounced } from "@/hooks/use-debounced";
import { messageOf } from "@/services/api-error";
import type { Option } from "@/types/common";

export interface ComboboxProps {
  value: Option | null;
  onChange: (option: Option | null) => void;
  /** Identifies the list in the cache. */
  source: readonly unknown[];
  /** Usually one page from the API; the person types to narrow it down. */
  load: (search: string) => Promise<Option[]>;
  id?: string;
  label?: string;
  placeholder?: string;
  clearable?: boolean;
  invalid?: boolean;
  describedBy?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  onBlur?: () => void;
  disabled?: boolean;
}

/** A picker for long lists, searched by the server. */
export function Combobox({
  value, onChange, source, load, id, label, placeholder = "Search…", clearable = false, invalid,
  describedBy, inputRef, onBlur, disabled,
}: ComboboxProps) {
  const [text, setText] = useState("");
  const search = useDebounced(text.trim(), 250);
  const [used, setUsed] = useState(false);
  const { data, error, isFetching } = useQuery({
    queryKey: ["options", ...source, search],
    queryFn: () => load(search),
    enabled: used,
  });
  const options = data ?? [];

  return (
    <Headless<Option | null> immediate disabled={disabled} value={value} onChange={onChange}
      by={(a, b) => a?.value === b?.value} onClose={() => setText("")}>
      <div className="relative" onFocus={() => setUsed(true)} onBlur={onBlur}>
        <ComboboxInput id={id} ref={inputRef} aria-label={label} autoComplete="off"
          displayValue={(option: Option | null) => option?.label ?? ""}
          onFocus={(event) => event.currentTarget.select()}
          // The click that gives focus also places the cursor, which would undo that.
          onClick={(event) => { if (!text) event.currentTarget.select(); }}
          onChange={(event) => {
            setUsed(true); // some tools enter text without focus
            setText(event.target.value.slice(0, 100));
            if (clearable && event.target.value === "") onChange(null);
          }}
          placeholder={placeholder} aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="min-h-10 w-full rounded-md border border-line bg-input hover:border-field py-1.5 pr-10 text-ink pl-3 text-ellipsis lg:min-h-9 placeholder:text-muted aria-invalid:border-danger disabled:bg-canvas disabled:text-muted" />
        <ComboboxButton aria-label="Show the list"
          className="absolute inset-y-0 right-0 px-3 text-muted">
          <ChevronsUpDown className="size-4" aria-hidden />
        </ComboboxButton>
      </div>
      <ComboboxOptions anchor={{ to: "bottom start", gap: 4 }}
        className="z-50 max-h-64! w-max max-w-80 min-w-(--input-width) overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-lg">
        {options.map((option) => (
          <ComboboxOption key={option.value} value={option}
            className="group flex items-start gap-2 px-3 py-2 data-focus:bg-canvas">
            <Check className="invisible mt-1 size-4 shrink-0 text-brand group-data-selected:visible" aria-hidden />
            <span className="min-w-0">
              <span className="block break-words">{option.label}</span>
              {option.hint && <span className="block text-sm break-words text-muted">{option.hint}</span>}
            </span>
          </ComboboxOption>
        ))}
        {options.length === 0 && (
          <p role="status" className="px-3 py-2 text-sm text-muted">
            {error ? messageOf(error) : isFetching || !data ? "Loading…" : "Nothing found."}
          </p>
        )}
      </ComboboxOptions>
    </Headless>
  );
}
