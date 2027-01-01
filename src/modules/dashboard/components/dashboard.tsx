"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { Table } from "@/components/data-table";
import { useMe } from "@/contexts/auth-context";
import { useCompany, useCompanyState } from "@/contexts/company-context";
import { useInboxCount } from "@/modules/approvals/hooks";
import { SetupSteps } from "@/modules/dashboard/components/setup-steps";
import { useProjects } from "@/modules/projects/hooks";
import { plural } from "@/utils/format";

/** Also works before a company exists or is chosen, unlike every other page. */
export function Dashboard() {
  const me = useMe();
  const { company, loading, error, retry } = useCompanyState();
  const hello = <PageHeader title={`Hello, ${me.full_name}`} />;

  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (company) return <>{hello}<CompanyDashboard key={company.id} /></>;
  return (
    <>
      {hello}
      <Section>
        {me.is_super_admin ? (
          <EmptyState title="Choose a company to work in"
            action={<ButtonLink href="/companies" look="primary">Open companies</ButtonLink>}>
            Pick one in the menu, or add a new one under Companies.
          </EmptyState>
        ) : (
          <EmptyState title="You are not in any active company">
            Ask your Company Admin to give you access.
          </EmptyState>
        )}
      </Section>
    </>
  );
}

const PROJECTS = { page_size: 5, is_active: true };

function CompanyDashboard() {
  const { access } = useCompany();
  const projects = useProjects(PROJECTS);
  const waiting = useInboxCount();
  return (
    <div className="mx-auto max-w-4xl">
      <SetupSteps />
      {waiting !== undefined && (
        <p className="mb-5">
          {waiting === 0 ? <span className="text-muted">Nothing is waiting for you.</span> : (
            <Link href="/approvals" className="font-medium underline decoration-field underline-offset-4 hover:decoration-ink">
              {plural(waiting, "approval")} waiting for you
            </Link>
          )}
        </p>
      )}
      <Section title={access.can("projects.view") ? "Projects" : "Your projects"}
        actions={projects.data && projects.data.total > projects.data.rows.length && (
          <ButtonLink look="quiet" href="/projects">See all {projects.data.total}</ButtonLink>
        )}>
        {!projects.data && projects.isPending && <Loading />}
        {!projects.data && projects.isError && (
          <ErrorState error={projects.error} onRetry={() => projects.refetch()} />
        )}
        {projects.data?.rows.length === 0 && <EmptyState title="No projects yet" />}
        {projects.data && projects.data.rows.length > 0 && (
          <Table caption="Projects" rows={projects.data.rows} rowKey={(row) => row.id} columns={[
            {
              header: "Project", cell: (row) => (
                <Link href={`/projects/${row.id}`} className="font-medium hover:underline">
                  {row.name}
                </Link>
              ),
            },
            { header: "Code", cell: (row) => row.code },
            { header: "Location", wide: true, cell: (row) => row.location ?? "—" },
          ]} />
        )}
      </Section>
    </div>
  );
}
