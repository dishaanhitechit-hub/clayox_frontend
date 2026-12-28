"use client";

import { useProject } from "@/modules/projects/hooks";

/** The API gives only the project's ID with a role. */
export function ProjectName({ id }: { id: string }) {
  const { data, isError } = useProject(id);
  if (isError) return "Unknown project";
  return data ? `${data.name} (${data.code})` : "…";
}
