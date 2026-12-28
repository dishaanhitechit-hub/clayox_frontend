import type { Metadata } from "next";
import { Suspense } from "react";

import { Loading } from "@/components/ui/states";
import { Login } from "@/modules/authentication/components/login";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <Suspense fallback={<Loading label="Opening Clayox…" />}><Login /></Suspense>;
}
