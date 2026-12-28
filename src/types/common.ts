import type { components } from "@/types/api";

export type Schemas = components["schemas"];

/**
 * A record from the API. The contract marks every output field as optional and
 * never says which can be null, so that is written down here, per record.
 */
export type Loaded<T, Nullable extends keyof T = never> = {
  [K in keyof T]-?: K extends Nullable
    ? Exclude<T[K], undefined> | null
    : Exclude<T[K], undefined>;
};

export interface Page<T> {
  rows: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ListQuery {
  page?: number;
  page_size?: number;
  q?: string;
  is_active?: boolean;
}

export interface Option {
  value: string;
  label: string;
  hint?: string | null;
}
