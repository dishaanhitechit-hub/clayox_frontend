/** Typed calls to the API. A path or field that is not in the contract does not compile. */
import createClient from "openapi-fetch";

import { errorFromResponse, networkError } from "@/services/api-error";
import { session } from "@/services/session";
import type { components, paths } from "@/types/api";
import type { Page } from "@/types/common";

async function send(request: Request): Promise<Response> {
  const response = await session.authorizedFetch(request);
  if (!response.ok) throw await errorFromResponse(response);
  return response;
}

export const api = createClient<paths>({
  baseUrl: typeof window === "undefined" ? "http://localhost" : window.location.origin,
  fetch: send, // throws ApiError, so callers only see successful answers
});

/** For sign-in help, where nobody is signed in yet. */
export const publicApi = createClient<paths>({
  baseUrl: typeof window === "undefined" ? "http://localhost" : window.location.origin,
  fetch: async (request) => {
    const response = await fetch(request).catch(() => { throw networkError(); });
    if (!response.ok) throw await errorFromResponse(response);
    return response;
  },
});

/** Chooses the company of a request. Always explicit, so a late reply or a
 *  half-finished form can never end up in another company. */
export function inCompany(companyId: string) {
  return { "X-Company-Id": companyId };
}

/** {"data": x} -> x */
export async function one<Out>(call: Promise<{ data?: { data?: unknown } }>): Promise<Out> {
  return (await call).data?.data as Out;
}

/** {"data": [...], "meta": {...}} -> Page */
export async function page<Out>(
  call: Promise<{ data?: { data?: unknown; meta?: components["schemas"]["PageMeta"] } }>,
): Promise<Page<Out>> {
  const { data } = await call;
  return {
    rows: (data?.data ?? []) as Out[],
    page: data?.meta?.page ?? 1,
    pageSize: data?.meta?.page_size ?? 25,
    total: data?.meta?.total ?? 0,
  };
}
