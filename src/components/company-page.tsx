"use client";

import type { ReactNode } from "react";

import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, Loading, NoAccess } from "@/components/ui/states";
import { useMe } from "@/contexts/auth-context";
import { useCompanyState } from "@/contexts/company-context";
import type { Need } from "@/lib/access";

/**
 * A page about the selected company. `needs`: any one of them is enough.
 * This only saves a request that would be refused; the API decides.
 */
export function CompanyPage({ needs = [], children }: { needs?: Need[]; children: ReactNode }) {
  const me = useMe();
  const { company, access, loading, error, retry } = useCompanyState();
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!company) {
    return (
      <Section>
        <EmptyState title="No company chosen"
          action={me.is_super_admin && <ButtonLink href="/companies">Open companies</ButtonLink>}>
          {me.is_super_admin ? "Choose a company at the top of the page first."
            : "You are not in any active company. Ask your Company Admin to give you access."}
        </EmptyState>
      </Section>
    );
  }
  if (needs.length > 0 && !needs.some((need) => access.has(need))) return <NoAccess />;
  // The key starts every page afresh in another company, open forms included.
  return <div key={company.id}>{children}</div>;
}

/** A page about all companies. */
export function SuperAdminPage({ children }: { children: ReactNode }) {
  return useMe().is_super_admin ? children : <NoAccess />;
}
