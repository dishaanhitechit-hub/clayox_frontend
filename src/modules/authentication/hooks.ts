"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import * as api from "./api";

const SESSIONS = ["sessions"];

export const useSessions = () => useQuery({ queryKey: SESSIONS, queryFn: api.listSessions });

export function useEndSession() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.endSession,
    onSettled: () => client.invalidateQueries({ queryKey: SESSIONS }),
  });
}

export function useChangePassword() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.changePassword,
    onSuccess: () => client.invalidateQueries({ queryKey: SESSIONS }), // others were ended
  });
}

/**
 * Reads #token=... once and removes it from the address bar and the history,
 * so it is not left on screen, in a bookmark or for the next person.
 * undefined: not read yet. null: there is none.
 */
export function useTokenFromAddress(): string | null | undefined {
  const [token, setToken] = useState<string | null>();
  useEffect(() => {
    function read() {
      const found = new URLSearchParams(window.location.hash.slice(1)).get("token");
      if (found) {
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
      // A second run finds nothing, and must keep what the first one found.
      setToken((known) => found ?? known ?? null);
    }
    read();
    window.addEventListener("hashchange", read); // a second link pasted into this page
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return token;
}
