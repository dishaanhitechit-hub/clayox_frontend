"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { PasswordField, TextField } from "@/components/form/fields";
import { Form } from "@/components/form/form";
import { Alert, Loading } from "@/components/ui/states";
import { useSession } from "@/contexts/auth-context";
import { loginSchema } from "@/modules/authentication/schemas";
import { session } from "@/services/session";
import { safePath } from "@/utils/safe-path";

import { AuthCard } from "./auth-card";

export function Login() {
  const state = useSession();
  const router = useRouter();
  const next = safePath(useSearchParams().get("next"));
  const form = useForm({
    resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" },
  });

  const signedIn = state.status === "signed-in";
  useEffect(() => { if (signedIn) router.replace(next); }, [signedIn, next, router]);
  if (signedIn || state.status === "starting") return <Loading label="Opening Clayox…" />;

  return (
    <AuthCard title="Sign in">
      {state.status === "signed-out" && state.reason === "expired" && (
        <Alert tone="info" className="mb-4">Your sign-in has ended. Please sign in again.</Alert>
      )}
      <Form form={form} submit="Sign in" wideButton
        onSubmit={({ email, password }) => session.signIn(email, password)}>
        <TextField control={form.control} name="email" label="Email" type="email"
          autoComplete="username" />
        <PasswordField control={form.control} name="password" label="Password"
          autoComplete="current-password" />
      </Form>
      <p className="mt-4 text-center text-sm">
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
          Forgot your password?
        </Link>
      </p>
    </AuthCard>
  );
}
