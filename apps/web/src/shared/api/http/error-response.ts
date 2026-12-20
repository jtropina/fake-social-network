import { type AppError, mapErrorCodeToStatus } from "@/shared/lib/errors";

/**
 * The body of a route handler response with an expected error
 * (fetchInBrowser reads it)
 */
type ErrorResponseBody = { error: AppError };

/** Answers a request to a route handler with an expected error. */
export function createErrorResponse(error: AppError): Response {
  return Response.json({ error } satisfies ErrorResponseBody, {
    status: mapErrorCodeToStatus(error.code),
  });
}
