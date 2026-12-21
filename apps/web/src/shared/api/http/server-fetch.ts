import type { z } from "zod";

import type { ErrorCode } from "@/shared/lib/errors";
import { err, ok, type Result } from "@/shared/lib/result";

export const EXTERNAL_API_TIMEOUT_MS = 5000;

/**
 * Error codes for expected responses and errors, received when making External API calls.
 * @prop code - the code that can be returned by fetchOnServer to a client.
 *
 * Some error codes are excluded from possible server response.
 * Example: ErrorCode.invalid_input (400).
 * Explanation:
 * - Invalid user's input must be validated and rejected before a call to external API.
 * - A 400 from the external API means the server's request is wrong (a bug, not the user's input),
 *   so server must respond with a 5xx error (external_api_rejected_request)
 *   instead of passing through the 400 error.
 */
export type ExternalApiErrorCode = {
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

function buildRawRequest(request: ReadRequest | WriteRequest): RequestInit {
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

function mapResponseToErrorCode(status: number): ExternalApiErrorCode {
  if (status === 404) return { code: "not_found" };
  if (status >= 500 || status === 429) {
    return { code: "external_api_unavailable" };
  }
  // Another status means the server's request is wrong (a bug)
  return { code: "external_api_rejected_request" };
}

function mapErrorToErrorCode(error: unknown): ExternalApiErrorCode | undefined {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return { code: "external_api_timeout" };
  }
  // response.json() rejects with a SyntaxError when the body isn't JSON.
  if (error instanceof SyntaxError) {
    return { code: "external_api_invalid_response" };
  }
  // fetch rejects with a TypeError when the network fails.
  if (error instanceof TypeError) return { code: "external_api_unavailable" };
  return undefined;
}

/**
 * Calls an external API from the server (the only place that does)
 * - Waits at most EXTERNAL_API_TIMEOUT_MS.
 * - Checks the body with the schema.
 * - Maps expected responses and errors to app's error codes, to pass to the client.
 * - Logs an unexpected status (400 - the request is wrong, a server bug).
 * - Re-throws unexpected errors that didn't pass the mapping to ExternalApiErrorCode (a bug, Next.js flow error)
 */
export async function fetchOnServer<S extends z.ZodType>(
  url: URL,
  schema: S,
  request: ReadRequest | WriteRequest,
): Promise<Result<ServerResponse<z.output<S>>, ExternalApiErrorCode>> {
  try {
    const response = await fetch(url, {
      ...buildRawRequest(request),
      signal: AbortSignal.timeout(EXTERNAL_API_TIMEOUT_MS),
    });
    if (!response.ok) {
      await response.body?.cancel();
      const appErrorCode = mapResponseToErrorCode(response.status);
      if (appErrorCode.code === "external_api_rejected_request") {
        console.error(
          `Request to ${url.href} failed with unexpected status ${response.status}`,
        );
      }
      return err(appErrorCode);
    }
    const body: unknown = await response.json();
    const parsedBody = schema.safeParse(body);

    return parsedBody.success
      ? ok({ data: parsedBody.data, headers: response.headers })
      : err({ code: "external_api_invalid_response" });
  } catch (error) {
    const appErrorCode = mapErrorToErrorCode(error);
    if (appErrorCode === undefined) throw error;
    return err(appErrorCode);
  }
}
