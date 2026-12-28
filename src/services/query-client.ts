import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/services/api-error";

export const ME = "me";
export const PERMISSIONS = "permissions";

export function createQueryClient(): QueryClient {
  /** A refusal means that what we know about this person's rights is out of date. */
  const refused = (error: unknown, key?: readonly unknown[]) => {
    if (!(error instanceof ApiError) || error.status !== 403) return;
    if (key?.[0] === ME) return;
    if (error.code === "COMPANY_ACCESS_DENIED") {
      void client.invalidateQueries({ queryKey: [ME] });
    } else if (key?.[0] !== PERMISSIONS) {
      void client.invalidateQueries({ queryKey: [PERMISSIONS] });
    }
  };
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => refused(error, query.queryKey) }),
    mutationCache: new MutationCache({ onError: (error) => refused(error) }),
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        retry: (count, error) =>
          count < 1 && error instanceof ApiError && (error.status === 0 || error.status >= 500),
      },
      // Results can hold one-time password links, so they are not kept.
      mutations: { retry: false, gcTime: 0 },
    },
  });
  return client;
}
