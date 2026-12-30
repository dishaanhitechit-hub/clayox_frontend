import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";

import { ToastProvider } from "@/components/ui/toast";
import { buildAccess } from "@/lib/access";
import { session } from "@/services/session";
import { vi } from "vitest";

import { json } from "./fake-api";

/** For vi.mock("@/contexts/company-context"): one company, with these rights. */
export const companyWith = (...permissions: string[]) => {
  const state = {
    company: { id: "c1", code: "C1", name: "Company" },
    access: buildAccess(false, {
      is_super_admin: false, is_company_admin: false, company: permissions, projects: [],
    }),
  };
  return { useCompany: () => state, useCompanyState: () => state };
};

export interface Sent { method: string; path: string; headers: Headers; body: unknown }

/** Answers by "METHOD path", and keeps what was sent. A function is called for each request. */
export function fakeServer(answers: Record<string, unknown>) {
  const sent: Sent[] = [];
  vi.spyOn(session, "authorizedFetch").mockImplementation(async (request) => {
    const path = new URL(request.url).pathname;
    const text = await request.text();
    sent.push({
      method: request.method, path, headers: request.headers, body: text ? JSON.parse(text) : null,
    });
    const answer = answers[`${request.method} ${path}`];
    if (typeof answer === "function") return (answer as () => Response)();
    return answer === undefined
      ? json({ error: { code: "NOT_FOUND", message: `No answer for ${path}` } }, 404)
      : json({ data: answer });
  });
  return sent;
}

export function show(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={client}><ToastProvider>{ui}</ToastProvider></QueryClientProvider>,
  );
  return client;
}
