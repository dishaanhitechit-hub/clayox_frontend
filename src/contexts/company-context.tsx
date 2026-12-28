"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

import { useMe } from "@/contexts/auth-context";
import { buildAccess, type Access, type MyPermissions } from "@/lib/access";
import { api, inCompany, one } from "@/services/api";
import { ApiError } from "@/services/api-error";
import { PERMISSIONS } from "@/services/query-client";

export interface CompanyChoice {
  id: string;
  code: string;
  name: string;
}

interface CompanyState {
  company: CompanyChoice | null;
  choose: (company: CompanyChoice) => void;
  access: Access;
  loading: boolean;
  error: unknown;
  retry: () => void;
}

const CompanyContext = createContext<CompanyState | null>(null);

// Each tab keeps its own company; a new tab starts with the last one used.
const storageKey = (userId: string) => `clayox-company:${userId}`;

function remembered(userId: string): string | null {
  try {
    const key = storageKey(userId);
    return sessionStorage.getItem(key) ?? localStorage.getItem(key);
  } catch {
    return null; // storage can be switched off
  }
}

function remember(userId: string, companyId: string): void {
  try {
    sessionStorage.setItem(storageKey(userId), companyId);
    localStorage.setItem(storageKey(userId), companyId);
  } catch {
    // Only a convenience.
  }
}

export function CompanyProvider({ children }: { children: ReactNode }) {
  const me = useMe();
  const [chosenId, setChosenId] = useState(() => remembered(me.id));

  const own = me.companies.find((item) => item.id === chosenId);
  // A Super Admin may work in companies they do not belong to.
  const lookUp = me.is_super_admin && !own && chosenId !== null;
  const other = useQuery({
    queryKey: ["companies", chosenId],
    queryFn: () => one<CompanyChoice>(api.GET("/api/companies/{company_id}", {
      params: { path: { company_id: chosenId! } },
    })),
    enabled: lookUp,
  });
  const gone = other.error instanceof ApiError && [403, 404].includes(other.error.status);
  const company = own ?? (lookUp && !gone ? other.data : me.companies[0]) ?? null;

  const mine = useQuery({
    queryKey: [PERMISSIONS, company?.id],
    queryFn: () => one<MyPermissions>(api.GET("/api/permissions/mine", {
      headers: inCompany(company!.id),
    })),
    enabled: company !== null,
  });

  const choose = useCallback((next: CompanyChoice) => {
    remember(me.id, next.id);
    setChosenId(next.id);
  }, [me.id]);

  const access = useMemo(
    () => buildAccess(me.is_super_admin, (company && mine.data) ?? null),
    [me.is_super_admin, company, mine.data],
  );
  const failed = lookUp && !gone && other.isError ? other : mine;
  const value: CompanyState = {
    company,
    choose,
    access,
    loading: (lookUp && other.isPending) || (company !== null && mine.isPending),
    error: failed.isError && !failed.data ? failed.error : null,
    retry: () => void failed.refetch(),
  };
  return <CompanyContext value={value}>{children}</CompanyContext>;
}

/** The selected company, which can still be missing or loading. */
export function useCompanyState(): CompanyState {
  const state = use(CompanyContext);
  if (!state) throw new Error("useCompanyState needs CompanyProvider");
  return state;
}

/** The selected company, inside <CompanyPage>, where there always is one. */
export function useCompany(): { company: CompanyChoice; access: Access } {
  const { company, access } = useCompanyState();
  if (!company) throw new Error("useCompany needs <CompanyPage>");
  return { company, access };
}
