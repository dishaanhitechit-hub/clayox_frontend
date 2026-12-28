"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  createContext, use, useEffect, useState, useSyncExternalStore, type ReactNode,
} from "react";

import { api, one } from "@/services/api";
import { createQueryClient, ME } from "@/services/query-client";
import { session, type SessionState } from "@/services/session";
import type { Loaded, Schemas } from "@/types/common";

export type MyCompany = Loaded<Schemas["MyCompany"]>;
export type Me = Loaded<Omit<Schemas["MeOutput"], "companies">, "phone">
  & { companies: MyCompany[] };

const STARTING: SessionState = { status: "starting" };

export function useSession(): SessionState {
  return useSyncExternalStore(session.subscribe, session.state, () => STARTING);
}

/** Starts the session once, and gives every sign-in its own empty cache. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useSession();
  useEffect(() => { void session.start(); }, []);
  const owner = state.status === "signed-in" ? state.sessionId : "nobody";
  return <OwnCache key={owner}>{children}</OwnCache>;
}

function OwnCache({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const MeContext = createContext<Me | null>(null);
export const MeProvider = MeContext.Provider;

export function useMeQuery() {
  return useQuery({ queryKey: [ME], queryFn: () => one<Me>(api.GET("/api/auth/me")) });
}

/** The signed-in person. Only inside the signed-in part of the app. */
export function useMe(): Me {
  const me = use(MeContext);
  if (!me) throw new Error("useMe needs the signed-in layout");
  return me;
}
