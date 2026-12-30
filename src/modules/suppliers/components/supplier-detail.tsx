"use client";

import { useState } from "react";

import { SetActiveDialog } from "@/components/set-active-dialog";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { MoreMenu } from "@/components/ui/more-menu";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useCompany } from "@/contexts/company-context";
import { stateName } from "@/lib/gst-states";
import { useSetSupplierActive, useSupplier } from "@/modules/suppliers/hooks";

import { EditSupplierDialog } from "./supplier-form";

export function SupplierDetail({ supplierId }: { supplierId: string }) {
  const { access } = useCompany();
  const query = useSupplier(supplierId);
  const setActive = useSetSupplierActive(supplierId);
  const [asking, setAsking] = useState<"edit" | "active" | null>(null);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  const supplier = query.data;
  return (
    <>
      <PageHeader title={supplier.name} description={supplier.code}
        badge={<StatusBadge active={supplier.is_active} />}
        actions={access.can("suppliers.edit") && (
          <>
            <Button onClick={() => setAsking("edit")}>Edit</Button>
            <MoreMenu items={[{
              label: supplier.is_active ? "Deactivate" : "Activate", onClick: () => setAsking("active"),
            }]} />
          </>
        )} />
      <Section>
        <Details items={[
          ["GSTIN", supplier.gstin], ["PAN", supplier.pan],
          ["GST state", stateName(supplier.state_code)],
          ["Contact person", supplier.contact_person], ["Phone", supplier.phone],
          ["Email", supplier.email], ["Payment terms", supplier.payment_terms],
          ["Address", supplier.address],
        ]} />
      </Section>
      <Section title="Bank details" actions={access.can("suppliers.configure") && (
        <ButtonLink href={`/suppliers/${supplier.id}/bank-details`} prefetch={false}>
          {supplier.bank_account_masked ? "View or change" : "Add bank details"}
        </ButtonLink>
      )}>
        <p className="py-4 first:pt-0">
          {supplier.bank_account_masked
            ? <>Account <span className="font-medium tabular-nums">{supplier.bank_account_masked}</span></>
            : "No bank details saved."}
        </p>
      </Section>
      {asking === "edit" && (
        <EditSupplierDialog supplier={supplier} onClose={() => setAsking(null)} />
      )}
      {asking === "active" && (
        <SetActiveDialog name={supplier.name} active={supplier.is_active}
          onConfirm={(active) => setActive.mutateAsync(active)} onClose={() => setAsking(null)} />
      )}
    </>
  );
}
