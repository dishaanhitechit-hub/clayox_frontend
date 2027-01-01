import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-start justify-center bg-menu px-4 py-12 sm:items-center">
      <div className="w-full max-w-sm">
        <Logo className="mb-6 justify-center text-lg" />
        <div className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          <h1 className="mb-5 text-center text-lg font-semibold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
