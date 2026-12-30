"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { EmptyState, ErrorState, Loading } from "@/components/ui/states";
import { Table } from "@/components/data-table";
import { useMe } from "@/contexts/auth-context";
import { useCompany, useCompanyState } from "@/contexts/company-context";
import { useCompanyQuery } from "@/hooks/use-company-data";
import { useInboxCount } from "@/modules/approvals/hooks";
import { listDepartments } from "@/modules/departments/api";
import { useProjects } from "@/modules/projects/hooks";
import { listRoles } from "@/modules/roles/api";
import { listUsers } from "@/modules/users/api";
import type { Page } from "@/types/common";

/** Also works before a company exists or is chosen, unlike every other page. */
export function Dashboard() {
  const me = useMe();
  const { company, loading, error, retry } = useCompanyState();
  const hello = <PageHeader title={`Hello, ${me.full_name}`} description={company?.name} />;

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
            Pick one at the top of the page, or add a new one under Companies.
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

const ONE = { page_size: 1, is_active: true };
const PROJECTS = { page_size: 5, is_active: true };

function CompanyDashboard() {
  const { access } = useCompany();
  const projects = useProjects(PROJECTS);
  const waiting = useInboxCount();
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-5">
        <Figure label="Waiting for you" href="/approvals" total={waiting} failed={false} />
        <Figure label="Active projects" href="/projects" total={projects.data?.total} failed={projects.isError} />
        {access.can("users.view") && (
          <Count area="users" label="Active users" href="/users" load={(id) => listUsers(id, ONE)} />
        )}
        {(access.can("departments.create") || access.can("departments.edit")) && (
          <Count area="departments" label="Active departments" href="/departments"
            load={(id) => listDepartments(id, ONE)} />
        )}
        {access.isAdmin && (
          <Count area="roles" label="Roles" href="/roles" load={(id) => listRoles(id, { page_size: 1 })} />
        )}
      </div>
      <Section title={access.can("projects.view") ? "Projects" : "Your projects"}
        actions={projects.data && projects.data.total > projects.data.rows.length && (
          <ButtonLink href="/projects">See all {projects.data.total}</ButtonLink>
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
                <Link href={`/projects/${row.id}`} className="font-semibold text-brand hover:underline">
                  {row.name}
                </Link>
              ),
            },
            { header: "Code", cell: (row) => row.code },
            { header: "Location", wide: true, cell: (row) => row.location ?? "—" },
          ]} />
        )}
      </Section>
    </>
  );
}

function Count({ area, load, ...rest }: {
  area: "users" | "departments" | "roles"; label: string; href: string;
  load: (companyId: string) => Promise<Page<unknown>>;
}) {
  const query = useCompanyQuery(area, ["count"], load);
  return <Figure {...rest} total={query.data?.total} failed={query.isError} />;
}

function Figure({ label, href, total, failed }: {
  label: string; href: string; total?: number; failed: boolean;
}) {
  return (
    <Link href={href} className="grow bg-surface px-4 py-4 hover:bg-canvas sm:px-5">
      <span className="block text-sm text-muted">{label}</span>
      <span className="text-2xl font-bold tabular-nums">{total ?? (failed ? "—" : "…")}</span>
    </Link>
  );
}
