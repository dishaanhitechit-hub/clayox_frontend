"use client";

import type { ReactNode } from "react";

import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/contexts/auth-context";

export function Providers({ children }: { children: ReactNode }) {
  return <ToastProvider><AuthProvider>{children}</AuthProvider></ToastProvider>;
}
