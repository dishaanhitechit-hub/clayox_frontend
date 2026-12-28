"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { ComboboxField, SelectField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Table } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Section } from "@/components/ui/section";
import { Alert, EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { areaKey } from "@/hooks/use-company-data";
import { requiredChoice } from "@/lib/fields";
import { listMembers, projectOptions } from "@/modules/projects/api";
import { ProjectName } from "@/modules/projects/components/project-name";
import { useAddMember } from "@/modules/projects/hooks";
import { roleOptions } from "@/modules/roles/api";
import type { Assignment, Assignments, User } from "@/modules/users/api";
import { useAssignments, useSetAssignments } from "@/modules/users/hooks";
import { messageOf } from "@/services/api-error";

const keyOf = (item: { role_id: string; project_id: string | null }) =>
  `${item.role_id}/${item.project_id ?? ""}`;
const toInput = ({ role_id, project_id }: Assignment) => ({ role_id, project_id });

/** The API replaces the whole list, so every change sends the version it was based on. */
export function UserRoles({ user }: { user: User }) {
  const query = useAssignments(user.id);
  const save = useSetAssignments(user.id);
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Assignment | null>(null);
  const { data } = query;

  return (
    <Section title="Roles" description="What this person may do, in the whole company or in one project."
      actions={data && <Button onClick={() => setAdding(true)}>Add role</Button>}>
      {!data && query.isPending && <Loading />}
      {!data && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {data && data.assignments.length === 0 && (
        <EmptyState title="No roles yet">
          {user.is_company_admin
            ? "As Company Admin, this person can already manage the company. Give a role to let them work with business documents."
            : "Without a role, this person can sign in but do very little."}
        </EmptyState>
      )}
      {data && data.assignments.length > 0 && (
        <Table caption="Roles" rows={data.assignments} rowKey={keyOf} columns={[
          { header: "Role", cell: (item) => <span className="font-semibold">{item.role_name}</span> },
          {
            header: "Where", cell: (item) => item.project_id
              ? <ProjectName id={item.project_id} /> : "Whole company",
          },
          {
            header: "Action", align: "right", cell: (item) => (
              <Button look="quiet" onClick={() => setRemoving(item)}
                aria-label={`Remove role ${item.role_name}`}>Remove</Button>
            ),
          },
        ]} />
      )}
      {adding && data && <AddRoleDialog user={user} current={data} onClose={() => setAdding(false)} />}
      {removing && data && (
        <ConfirmDialog title={`Remove the role ${removing.role_name}?`} confirm="Remove" danger
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await save.mutateAsync({
              assignments: data.assignments.filter((item) => keyOf(item) !== keyOf(removing))
                .map(toInput),
              row_version: data.row_version,
            }).catch(async (error: unknown) => {
              void query.refetch(); // shows the latest list, for another try
              throw error;
            });
            toast.done("Role removed.");
          }}>
          {user.full_name} loses these rights at once.
        </ConfirmDialog>
      )}
    </Section>
  );
}

const schema = z.object({
  role_id: requiredChoice,
  where: z.enum(["company", "project"]),
  project_id: z.string().nullable(),
}).refine((value) => value.where === "company" || value.project_id, {
  path: ["project_id"], message: "Choose a project.",
});

function AddRoleDialog({ user, current, onClose }: {
  user: User; current: Assignments; onClose: () => void;
}) {
  const { company } = useCompany();
  const save = useSetAssignments(user.id);
  const addMember = useAddMember();
  const query = useAssignments(user.id);
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role_id: "", where: "company" as const, project_id: null },
  });
  const [where, projectId] = useWatch({ control: form.control, name: ["where", "project_id"] });

  // The API gives a project role only to members of the project.
  const chosen = where === "project" ? projectId : null;
  const members = useQuery({
    queryKey: areaKey(company.id, "projects", "members", chosen),
    queryFn: () => listMembers(company.id, chosen!),
    enabled: chosen !== null,
  });
  const missing = chosen !== null && members.data !== undefined
    && !members.data.some((member) => member.id === user.id);

  return (
    <Dialog title="Add role" description={`For ${user.full_name}`} onClose={onClose}>
      <Form form={form} submit="Add role" onCancel={onClose} blocked={missing}
        onReload={async () => { await query.refetch(); }}
        onSubmit={async (values) => {
          const added = {
            role_id: values.role_id,
            project_id: values.where === "project" ? values.project_id : null,
          };
          await save.mutateAsync({
            assignments: [...current.assignments.map(toInput), added],
            row_version: current.row_version,
          });
          toast.done("Role added.");
          onClose();
        }}>
        <ComboboxField control={form.control} name="role_id" label="Role"
          source={[company.id, "roles"]} load={(q) => roleOptions(company.id, q)} />
        <SelectField control={form.control} name="where" label="Where" options={[
          { value: "company", label: "Whole company" },
          { value: "project", label: "One project" },
        ]} />
        {where === "project" && (
          <ComboboxField control={form.control} name="project_id" label="Project"
            source={[company.id, "projects"]} load={(q) => projectOptions(company.id, q)} />
        )}
        {missing && (
          <Alert tone="info">
            <p>{user.full_name} is not a member of this project yet, and must be one first.</p>
            {addMember.isError && <p className="mt-1 text-danger">{messageOf(addMember.error)}</p>}
            <Button className="mt-2" busy={addMember.isPending}
              onClick={() => addMember.mutate({ projectId: chosen, userId: user.id })}>
              Add to the project
            </Button>
          </Alert>
        )}
      </Form>
    </Dialog>
  );
}
