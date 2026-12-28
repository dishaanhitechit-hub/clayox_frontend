"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { PasswordField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Details, PageHeader, Section } from "@/components/ui/section";
import { ErrorState, Loading } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useMe } from "@/contexts/auth-context";
import { MIN_PASSWORD } from "@/lib/fields";
import { useChangePassword, useEndSession, useSessions } from "@/modules/authentication/hooks";
import { changePasswordSchema } from "@/modules/authentication/schemas";
import { session } from "@/services/session";
import { deviceName } from "@/utils/device";
import { formatDateTime } from "@/utils/format";

export function Profile() {
  const me = useMe();
  return (
    <>
      <PageHeader title="Your profile" />
      <Section>
        <Details items={[
          ["Name", me.full_name],
          ["Email", me.email],
          ["Phone", me.phone],
          ["Companies", me.is_super_admin ? "All (Super Admin)"
            : me.companies.map((company) => company.name).join("\n")],
        ]} />
      </Section>
      <ChangePassword />
      <Devices />
    </>
  );
}

const EMPTY = { current_password: "", new_password: "", repeat: "" };

function ChangePassword() {
  const change = useChangePassword();
  const toast = useToast();
  const form = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });
  return (
    <Section title="Change password" description="Your other devices will be signed out.">
      <div className="max-w-md p-4 sm:p-5">
        <Form form={form} submit="Change password"
          onSubmit={async ({ current_password, new_password }) => {
            await change.mutateAsync({ current_password, new_password });
            form.reset(EMPTY);
            toast.done("Password changed. Other devices were signed out.");
          }}>
          <PasswordField control={form.control} name="current_password" label="Current password"
            autoComplete="current-password" />
          <PasswordField control={form.control} name="new_password" label="New password"
            autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters.`} />
          <PasswordField control={form.control} name="repeat" label="Repeat the new password"
            autoComplete="new-password" />
        </Form>
      </div>
    </Section>
  );
}

function Devices() {
  const query = useSessions();
  const end = useEndSession();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  return (
    <Section title="Signed-in devices" description="Sign out any device you do not know, then change your password."
      actions={<Button onClick={() => setAsking(true)}>Sign out everywhere</Button>}>
      {query.isPending && <Loading />}
      {query.isError && !query.data && <ErrorState error={query.error} onRetry={() => query.refetch()} />}
      <ul className="divide-y divide-line">
        {query.data?.map((item) => {
          const name = deviceName(item.user_agent, item.client);
          return (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {name} {item.is_current && <Badge tone="brand">This device</Badge>}
                </p>
                <p className="text-sm text-muted">
                  Signed in {formatDateTime(item.created_at)}
                  {item.ip_address && ` from ${item.ip_address}`} · last active {formatDateTime(item.refreshed_at)}
                </p>
              </div>
              {!item.is_current && (
                <Button look="quiet" aria-label={`Sign out ${name}`}
                  busy={end.isPending && end.variables === item.id}
                  onClick={() => end.mutate(item.id, {
                    onSuccess: () => toast.done("Device signed out."), onError: toast.failed,
                  })}>Sign out</Button>
              )}
            </li>
          );
        })}
      </ul>
      {asking && (
        <ConfirmDialog title="Sign out everywhere?" confirm="Sign out everywhere"
          onClose={() => setAsking(false)}
          onConfirm={() => session.signOut({ everywhere: true })}>
          All your devices are signed out, including this one.
        </ConfirmDialog>
      )}
    </Section>
  );
}
