"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { PasswordField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { ButtonLink } from "@/components/ui/button";
import { Loading } from "@/components/ui/states";
import { MIN_PASSWORD } from "@/lib/fields";
import { resetPassword } from "@/modules/authentication/api";
import { useTokenFromAddress } from "@/modules/authentication/hooks";
import { setPasswordSchema } from "@/modules/authentication/schemas";
import { ApiError } from "@/services/api-error";

import { AuthCard } from "./auth-card";

export function SetPassword() {
  const token = useTokenFromAddress();
  if (token === undefined) return <Loading />;
  if (token === null) return <BadLink />;
  return <SetPasswordForm key={token} token={token} />;
}

function BadLink() {
  return (
    <AuthCard title="This link does not work">
      <p>
        It is not complete, was already used, or is too old. Ask for a new link, or get one by
        email.
      </p>
      <ButtonLink href="/forgot-password" look="primary" className="mt-5 w-full">Get a new link</ButtonLink>
      <ButtonLink href="/login" look="quiet" className="mt-2 w-full">Back to sign in</ButtonLink>
    </AuthCard>
  );
}

function SetPasswordForm({ token }: { token: string }) {
  const [result, setResult] = useState<"done" | "bad-link" | null>(null);
  const form = useForm({
    resolver: zodResolver(setPasswordSchema), defaultValues: { password: "", repeat: "" },
  });
  if (result === "bad-link") return <BadLink />;
  if (result === "done") {
    return (
      <AuthCard title="Your password is set">
        <p role="status">You can now sign in with your email and this password.</p>
        <ButtonLink href="/login" look="primary" className="mt-5 w-full">Sign in</ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choose your password">
      <Form form={form} submit="Save password" wideButton
        onSubmit={async ({ password }) => {
          try {
            await resetPassword(token, password);
            setResult("done");
          } catch (error) {
            if (!(error instanceof ApiError && error.code === "LINK_INVALID")) throw error;
            setResult("bad-link");
          }
        }}>
        <PasswordField control={form.control} name="password" label="New password"
          autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters.`} />
        <PasswordField control={form.control} name="repeat" label="Repeat the password"
          autoComplete="new-password" />
      </Form>
    </AuthCard>
  );
}
