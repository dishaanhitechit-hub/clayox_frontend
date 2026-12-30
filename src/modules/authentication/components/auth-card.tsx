import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-start justify-center px-4 py-12 sm:items-center">
      <div className="w-full max-w-sm">
        <Logo className="mb-5" />
        <div className="rounded-md border border-line bg-surface">
          <h1 className="border-b border-line bg-band text-white px-5 py-2.5 text-lg font-semibold">{title}</h1>
          <div className="p-5">{children}</div>
        </div>
      </div>
    </main>
  );
}
