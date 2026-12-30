"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MoreMenu } from "@/components/ui/more-menu";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompanyState } from "@/contexts/company-context";
import type { Company } from "@/modules/companies/api";
import { useCompanyRecord, useSetCompanyActive } from "@/modules/companies/hooks";
import { formatDateTime } from "@/utils/format";

import { CompanyAdmins } from "./company-admins";
import { EditCompanyDialog } from "./company-form";

export function CompanyDetail({ companyId }: { companyId: string }) {
  const query = useCompanyRecord(companyId);
  if (query.data) return <Loaded company={query.data} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  return <Loading />;
}

function Loaded({ company }: { company: Company }) {
  const { company: selected, choose } = useCompanyState();
  const setActive = useSetCompanyActive(company.id);
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState<"edit" | "active" | null>(null);
  const isSelected = selected?.id === company.id;

  return (
    <>
      <PageHeader title={company.name} description={company.code}
        badge={<>
          <StatusBadge active={company.is_active} />
          {isSelected && <Badge tone="brand">You are working in it</Badge>}
        </>}
        actions={<>
          {!isSelected && (
            <Button look="primary" onClick={() => { choose(company); router.push("/"); }}>
              Work in this company
            </Button>
          )}
          <Button onClick={() => setAsking("edit")}>Edit</Button>
          <MoreMenu items={[{
            label: company.is_active ? "Deactivate" : "Activate", onClick: () => setAsking("active"),
          }]} />
        </>} />
      <Section>
        <Details items={[
          ["GSTIN", company.gstin],
          ["PAN", company.pan],
          ["Email", company.email],
          ["Phone", company.phone],
          ["Address", company.address],
          ["Added", formatDateTime(company.created_at)],
        ]} />
      </Section>
      <CompanyAdmins company={company} />

      {asking === "edit" && <EditCompanyDialog company={company} onClose={() => setAsking(null)} />}
      {asking === "active" && (
        <ConfirmDialog onClose={() => setAsking(null)} danger={company.is_active}
          title={company.is_active ? `Deactivate ${company.name}?` : `Activate ${company.name}?`}
          confirm={company.is_active ? "Deactivate" : "Activate"}
          onConfirm={async () => {
            await setActive.mutateAsync(!company.is_active);
            toast.done(company.is_active ? "Company deactivated." : "Company activated.");
          }}>
          {company.is_active
            ? "All its users lose access at once. Nothing is deleted, and you can activate it again."
            : "Its users get their access back."}
        </ConfirmDialog>
      )}
    </>
  );
}
