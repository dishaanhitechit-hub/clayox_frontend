"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, type Control } from "react-hook-form";
import type { z } from "zod";

import { TextAreaField, TextField } from "@/components/form/fields";
import { EditingVersion, Form } from "@/components/form/form";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import type { Project } from "@/modules/projects/api";
import { useCreateProject, useReloadProject, useUpdateProject } from "@/modules/projects/hooks";
import { newProjectSchema, projectSchema } from "@/modules/projects/schemas";

type FieldsControl = Control<z.input<typeof projectSchema>, unknown, unknown>;

function ProjectFields({ control }: { control: FieldsControl }) {
  return (
    <>
      <TextField control={control} name="location" label="Location" optional />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={control} name="start_date" label="Start date" type="date" optional />
        <TextField control={control} name="end_date" label="End date" type="date" optional />
      </div>
      <TextAreaField control={control} name="description" label="Description" optional />
    </>
  );
}

export function CreateProjectDialog({ onClose }: { onClose: () => void }) {
  const create = useCreateProject();
  const router = useRouter();
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(newProjectSchema),
    defaultValues: {
      code: "", name: "", location: "", start_date: "", end_date: "", description: "",
    },
  });
  return (
    <Dialog title="Add project" onClose={onClose}>
      <Form form={form} submit="Add project" onCancel={onClose} codes={{ CODE_IN_USE: "code" }}
        onSubmit={async (values) => {
          const project = await create.mutateAsync(values);
          toast.done(`${project.name} was added.`);
          router.push(`/projects/${project.id}`);
        }}>
        <TextField control={form.control} name="name" label="Name" autoFocus />
        <TextField control={form.control} name="code" label="Code" placeholder="KOL01" maxLength={20}
          hint="Short, in capitals. It becomes part of document numbers and cannot change later." />
        <ProjectFields control={form.control as unknown as FieldsControl} />
      </Form>
    </Dialog>
  );
}

export function EditProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const reload = useReloadProject(project.id);
  return (
    <Dialog title={`Edit ${project.code}`} onClose={onClose}>
      <EditingVersion record={project} reload={reload}>
        {(version, onReload) => <EditProject project={version} onReload={onReload} onClose={onClose} />}
      </EditingVersion>
    </Dialog>
  );
}

function EditProject({ project, onReload, onClose }: {
  project: Project; onReload: () => Promise<void>; onClose: () => void;
}) {
  const update = useUpdateProject(project.id);
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project.name, location: project.location ?? "",
      start_date: project.start_date ?? "", end_date: project.end_date ?? "",
      description: project.description ?? "",
    },
  });
  return (
    <Form form={form} submit="Save" onCancel={onClose} onReload={onReload}
      onSubmit={async (values) => {
        await update.mutateAsync({ ...values, row_version: project.row_version });
        toast.done("Project saved.");
        onClose();
      }}>
      <TextField control={form.control} name="name" label="Name" autoFocus />
      <ProjectFields control={form.control as unknown as FieldsControl} />
    </Form>
  );
}
