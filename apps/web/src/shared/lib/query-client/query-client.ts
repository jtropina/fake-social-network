import { isServer, QueryClient } from "@tanstack/react-query";

import { canRetryRequest } from "@/shared/api";

let browserQueryClient: QueryClient | undefined;

// No default staleTime or gcTime (every query sets its own).
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: canRetryRequest } },
  });
}

/**
 * Returns the query client
 * - a new one for each server render (users never share data)
 * - one for the browser tab
 *   (the cache outlives navigation and a render that React throws away)
 */
export function getQueryClient(): QueryClient {
  if (isServer) return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
