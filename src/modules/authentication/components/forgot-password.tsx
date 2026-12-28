"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { ButtonLink } from "@/components/ui/button";
import { forgotPassword } from "@/modules/authentication/api";
import { forgotSchema } from "@/modules/authentication/schemas";

import { AuthCard } from "./auth-card";

export function ForgotPassword() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  if (sentTo) {
    return (
      <AuthCard title="Check your email">
        {/* The API does not say whether the account exists, so neither do we. */}
        <p role="status">
          If <strong className="break-all">{sentTo}</strong> has a Clayox account, a link to choose
          a new password is on its way. It works for one hour.
        </p>
        <p className="mt-3 text-sm text-muted">
          Nothing arrived? Your Company Admin can also give you a link.
        </p>
        <ButtonLink href="/login" className="mt-5 w-full">Back to sign in</ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Forgot your password?">
      <p className="mb-4 text-muted">Enter your email to get a link for choosing a new one.</p>
      <Form form={form} submit="Send link" wideButton
        onSubmit={async ({ email }) => { await forgotPassword(email); setSentTo(email); }}>
        <TextField control={form.control} name="email" label="Email" type="email"
          autoComplete="username" />
      </Form>
      <ButtonLink href="/login" look="quiet" className="mt-2 w-full">Back to sign in</ButtonLink>
    </AuthCard>
  );
}
