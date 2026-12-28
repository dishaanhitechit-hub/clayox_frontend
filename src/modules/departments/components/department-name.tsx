"use client";

import { useDepartment } from "@/modules/departments/hooks";

/** The API gives only the department's ID with a person. */
export function DepartmentName({ id }: { id: string | null }) {
  const { data, isError } = useDepartment(id);
  if (!id || isError) return "—";
  return data?.name ?? "…";
}
