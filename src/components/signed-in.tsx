"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AppShell } from "@/components/app-shell";
import { ErrorState, Loading } from "@/components/ui/states";
import { MeProvider, useMeQuery, useSession } from "@/contexts/auth-context";
import { CompanyProvider } from "@/contexts/company-context";
import { session } from "@/services/session";
import { ApiError } from "@/services/api-error";

/** Everything behind sign-in. Shows nothing of the app until we know who it is. */
export function SignedIn({ children }: { children: ReactNode }) {
  const state = useSession();
  const router = useRouter();

  const reason = state.status === "signed-out" ? state.reason : null;
  useEffect(() => {
    if (!reason) return;
    const here = window.location.pathname + window.location.search;
    // After choosing to leave, the next person should not land on this page.
    const comeBack = reason !== "left" && here !== "/";
    router.replace(comeBack ? `/login?next=${encodeURIComponent(here)}` : "/login");
  }, [reason, router]);

  if (state.status === "unreachable") {
    return (
      <main><ErrorState error={new ApiError(0, "NETWORK_ERROR", state.message)}
        onRetry={() => void session.start()} /></main>
    );
  }
  if (state.status !== "signed-in") return <Loading label="Opening Clayox…" />;
  return <WithMe>{children}</WithMe>;
}

function WithMe({ children }: { children: ReactNode }) {
  const query = useMeQuery();
  if (query.data) {
    return (
      <MeProvider value={query.data}>
        <CompanyProvider><AppShell>{children}</AppShell></CompanyProvider>
      </MeProvider>
    );
  }
  if (query.isError) return <main><ErrorState error={query.error} onRetry={() => query.refetch()} /></main>;
  return <Loading label="Opening Clayox…" />;
}
