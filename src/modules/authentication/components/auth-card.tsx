import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-start justify-center px-4 py-12 sm:items-center">
      <div className="w-full max-w-sm">
        <Logo className="mb-8 justify-center text-xl" />
        <div className="rounded-xl border border-line bg-surface p-6">
          <h1 className="mb-4 text-xl font-bold">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
