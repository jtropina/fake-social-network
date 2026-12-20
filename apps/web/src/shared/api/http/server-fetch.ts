import type { z } from "zod";

import type { ErrorCode } from "@/shared/lib/errors";
import { err, ok, type Result } from "@/shared/lib/result";

export const EXTERNAL_API_TIMEOUT_MS = 5000;

export type ExternalApiError = {
  code: Extract<ErrorCode, "not_found" | `external_api_${string}`>;
};

/**
 * A read, cached by Next.js
 * @prop revalidate - seconds the response stays in the Next.js data cache
 */
export type ReadRequest = { revalidate: number };

/**
 * A write, never cached
 * @prop body - sent as JSON
 */
export type WriteRequest = {
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

/**
 * @prop data - the body checked with the schema
 */
type ServerResponse<T> = { data: T; headers: Headers };

const INVALID_RESPONSE: ExternalApiError = {
  code: "external_api_invalid_response",
};

function mapRequestToInit(request: ReadRequest | WriteRequest): RequestInit {
  if ("revalidate" in request) {
    return { method: "GET", next: { revalidate: request.revalidate } };
  }
  return request.body === undefined
    ? { method: request.method }
    : {
        method: request.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request.body),
      };
}

function mapStatusToError(status: number): ExternalApiError {
  if (status === 404) return { code: "not_found" };
  if (status >= 500 || status === 429) {
    return { code: "external_api_unavailable" };
  }
  return INVALID_RESPONSE;
}

function mapFailureToError(error: unknown): ExternalApiError | undefined {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return { code: "external_api_timeout" };
  }
  // response.json() rejects with a SyntaxError when the body isn't JSON.
  if (error instanceof SyntaxError) return INVALID_RESPONSE;
  // fetch rejects with a TypeError when the network fails.
  if (error instanceof TypeError) return { code: "external_api_unavailable" };
  return undefined;
}

/**
 * Calls an external API from the server (the only place that does)
 * - waits at most EXTERNAL_API_TIMEOUT_MS, the body included
 * - maps a timeout, a network failure and a status other than 2xx to an error
 * - checks the body with the schema
 * - rethrows other errors
 *   (a bug or a Next.js control flow error isn't an API failure)
 */
export async function fetchOnServer<S extends z.ZodType>(
  url: URL,
  schema: S,
  request: ReadRequest | WriteRequest,
): Promise<Result<ServerResponse<z.output<S>>, ExternalApiError>> {
  try {
    const response = await fetch(url, {
      ...mapRequestToInit(request),
      signal: AbortSignal.timeout(EXTERNAL_API_TIMEOUT_MS),
    });
    if (!response.ok) {
      await response.body?.cancel();
      return err(mapStatusToError(response.status));
    }
    const body: unknown = await response.json();
    const parsedBody = schema.safeParse(body);
    return parsedBody.success
      ? ok({ data: parsedBody.data, headers: response.headers })
      : err(INVALID_RESPONSE);
  } catch (error) {
    const apiError = mapFailureToError(error);
    if (apiError === undefined) throw error;
    return err(apiError);
  }
}
