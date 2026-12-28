"use client";

import { useState } from "react";

import { Combobox } from "@/components/combobox";
import { Table } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import type { Project } from "@/modules/projects/api";
import { useAddMember, useMembers, useRemoveMember } from "@/modules/projects/hooks";
import { userOptions, type User } from "@/modules/users/api";
import { UserStatus } from "@/modules/users/components/user-list";
import type { Option } from "@/types/common";

export function ProjectMembers({ project }: { project: Project }) {
  const { company, access } = useCompany();
  const query = useMembers(project.id);
  const add = useAddMember();
  const remove = useRemoveMember(project.id);
  const toast = useToast();
  const [chosen, setChosen] = useState<Option | null>(null);
  const [removing, setRemoving] = useState<User | null>(null);
  const members = query.data;

  async function addChosen() {
    if (!chosen) return;
    try {
      await add.mutateAsync({ projectId: project.id, userId: chosen.value });
      toast.done(`${chosen.label} is now a member.`);
      setChosen(null);
    } catch (error) {
      toast.failed(error);
    }
  }

  return (
    <Section title="Members" description="Members see this project. A role decides what else they may do in it.">
      {access.can("users.view") ? (
        <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-48 grow sm:max-w-sm">
            <Combobox label="Person to add" placeholder="Find a person to add…" value={chosen}
              onChange={setChosen} clearable source={[company.id, "users"]}
              load={(q) => userOptions(company.id, q)} />
          </div>
          <Button disabled={!chosen} busy={add.isPending} onClick={addChosen}>Add member</Button>
        </div>
      ) : (
        <p className="border-b border-line px-4 py-3 text-sm text-muted sm:px-5">
          To add people, you also need the right to see users.
        </p>
      )}
      {!members && query.isPending && <Loading />}
      {!members && query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      {members?.length === 0 && <EmptyState title="No members yet" />}
      {members && members.length > 0 && (
        <Table caption="Members" rows={members} rowKey={(user) => user.id} columns={[
          {
            header: "Name", cell: (user) => (
              <>
                <span className="font-semibold">{user.full_name}</span>
                <span className="block text-sm break-all text-muted">{user.email}</span>
              </>
            ),
          },
          { header: "Job title", wide: true, cell: (user) => user.job_title ?? "—" },
          { header: "Status", wide: true, cell: (user) => <UserStatus user={user} /> },
          {
            header: "Action", align: "right", cell: (user) => (
              <Button look="quiet" aria-label={`Remove ${user.full_name}`}
                onClick={() => setRemoving(user)}>Remove</Button>
            ),
          },
        ]} />
      )}
      {removing && (
        <ConfirmDialog title={`Remove ${removing.full_name} from the project?`} confirm="Remove"
          danger onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await remove.mutateAsync(removing.id);
            toast.done("Member removed.");
          }}>
          Their roles in this project end too. They stay in the company.
        </ConfirmDialog>
      )}
    </Section>
  );
}
