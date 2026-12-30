"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Button, ButtonLink } from "@/components/ui/button";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { Alert, ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCompany } from "@/contexts/company-context";
import { areaKey } from "@/hooks/use-company-data";
import {
  saveBankDetails, viewBankDetails, type BankDetails as Bank, type Supplier,
} from "@/modules/suppliers/api";
import { useReloadSupplier, useSupplier } from "@/modules/suppliers/hooks";
import { bankSchema } from "@/modules/suppliers/schemas";
import { messageOf } from "@/services/api-error";

export function BankDetails({ supplierId }: { supplierId: string }) {
  const query = useSupplier(supplierId);
  if (!query.data) {
    return query.isError
      ? <ErrorState error={query.error} onRetry={() => query.refetch()} /> : <Loading />;
  }
  return (
    <>
      <PageHeader title="Bank details" description={`${query.data.name} (${query.data.code})`}
        actions={<ButtonLink href={`/suppliers/${supplierId}`}>Back to the supplier</ButtonLink>} />
      <Account supplier={query.data} />
    </>
  );
}

/**
 * The account number lives only in this component's state: it is gone when the
 * person leaves the page or hides it. The query cache never sees it.
 */
function Account({ supplier }: { supplier: Supplier }) {
  const { company } = useCompany();
  const client = useQueryClient();
  const toast = useToast();
  const reload = useReloadSupplier(supplier.id);
  const [details, setDetails] = useState<Bank | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const saved = supplier.bank_account_masked !== null;

  async function show() {
    setBusy(true);
    setProblem(null);
    try {
      setDetails(await viewBankDetails(company.id, supplier.id));
    } catch (error) {
      setProblem(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  if (editing || !saved) {
    return (
      <Section>
        <div className="max-w-lg p-4 sm:p-5">
          <BankForm details={details} submit={saved ? "Save" : "Add bank details"}
            onCancel={saved ? () => setEditing(false) : undefined}
            onReload={async () => {
              // What is on screen is out of date, so it has to be looked at again.
              setDetails(null);
              setEditing(false);
              await reload();
            }}
            onSubmit={async (values) => {
              const next = await saveBankDetails(company.id, supplier.id, {
                ...values, row_version: details?.row_version ?? supplier.row_version,
              });
              setDetails(next);
              await client.invalidateQueries({ queryKey: areaKey(company.id, "suppliers") });
              setEditing(false);
              toast.done("Bank details saved.");
            }} />
        </div>
      </Section>
    );
  }
  return (
    <Section>
      {details ? (
        <>
          <Details items={[
            ["Account holder", details.account_holder],
            ["Account number", <span key="number" className="tabular-nums">{details.account_number}</span>],
            ["IFSC", details.ifsc], ["Bank", details.bank_name], ["Branch", details.branch],
          ]} />
          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3 sm:px-5">
            <Button onClick={() => setDetails(null)}>Hide</Button>
            <Button onClick={() => setEditing(true)}>Change</Button>
          </div>
        </>
      ) : (
        <div className="space-y-4 px-4 py-5 sm:px-5">
          {problem && <Alert>{problem}</Alert>}
          <p>Account <span className="font-semibold tabular-nums">{supplier.bank_account_masked}</span></p>
          <p className="text-sm text-muted">
            Each time someone looks at the full number, it is written to the audit log.
          </p>
          <Button busy={busy} onClick={show}>Show the full details</Button>
        </div>
      )}
    </Section>
  );
}

function BankForm({ details, submit, onCancel, onReload, onSubmit }: {
  details: Bank | null; submit: string; onCancel?: () => void;
  onReload: () => Promise<unknown>;
  onSubmit: (values: Omit<Bank, "row_version">) => Promise<unknown>;
}) {
  const form = useForm({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      account_holder: details?.account_holder ?? "", bank_name: details?.bank_name ?? "",
      branch: details?.branch ?? "", ifsc: details?.ifsc ?? "",
      account_number: details?.account_number ?? "",
    },
  });
  return (
    <Form form={form} submit={submit} onCancel={onCancel} onReload={onReload} onSubmit={onSubmit}>
      <TextField control={form.control} name="account_holder" label="Account holder" />
      <TextField control={form.control} name="account_number" label="Account number" />
      <TextField control={form.control} name="ifsc" label="IFSC" />
      <TextField control={form.control} name="bank_name" label="Bank" />
      <TextField control={form.control} name="branch" label="Branch" optional />
    </Form>
  );
}
