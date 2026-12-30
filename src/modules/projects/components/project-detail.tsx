"use client";

import { useState } from "react";

import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MoreMenu } from "@/components/ui/more-menu";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import type { Project } from "@/modules/projects/api";
import { useProject, useSetProjectActive } from "@/modules/projects/hooks";
import { formatDay } from "@/utils/format";

import { EditProjectDialog } from "./project-form";
import { ProjectMembers } from "./project-members";

export function ProjectDetail({ projectId }: { projectId: string }) {
  const query = useProject(projectId);
  if (query.data) return <Loaded project={query.data} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  return <Loading />;
}

function Loaded({ project }: { project: Project }) {
  const { access } = useCompany();
  const setActive = useSetProjectActive(project.id);
  const toast = useToast();
  const [asking, setAsking] = useState<"edit" | "active" | null>(null);

  return (
    <>
      <PageHeader title={project.name} description={project.code}
        badge={<StatusBadge active={project.is_active} />}
        actions={<>
          {access.canInProject("projects.edit", project.id) && (
            <Button onClick={() => setAsking("edit")}>Edit</Button>
          )}
          <MoreMenu items={[access.isSuperAdmin && {
            label: project.is_active ? "Deactivate" : "Activate", onClick: () => setAsking("active"),
          }]} />
        </>} />
      <Section>
        <Details items={[
          ["Location", project.location],
          ["Start date", formatDay(project.start_date)],
          ["End date", formatDay(project.end_date)],
          ["Description", project.description],
        ]} />
      </Section>
      {access.canInProject("projects.configure", project.id) && <ProjectMembers project={project} />}

      {asking === "edit" && <EditProjectDialog project={project} onClose={() => setAsking(null)} />}
      {asking === "active" && (
        <ConfirmDialog onClose={() => setAsking(null)} danger={project.is_active}
          title={project.is_active ? `Deactivate ${project.name}?` : `Activate ${project.name}?`}
          confirm={project.is_active ? "Deactivate" : "Activate"}
          onConfirm={async () => {
            await setActive.mutateAsync(!project.is_active);
            toast.done(project.is_active ? "Project deactivated." : "Project activated.");
          }}>
          {project.is_active
            ? "Only admins will still see it, and roles in it stop counting. Nothing is deleted."
            : "Its members see it again, and their roles in it count again."}
        </ConfirmDialog>
      )}
    </>
  );
}
