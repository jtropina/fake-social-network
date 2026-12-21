import { type AppError, mapErrorCodeToHTTPStatus } from "@/shared/lib/errors";

type ServerErrorResponseBody = { error: AppError };

/** Answers to a route handler with an expected error. */
export function createErrorResponse(error: AppError): Response {
  return Response.json({ error } satisfies ServerErrorResponseBody, {
    status: mapErrorCodeToHTTPStatus(error.code),
  });
}
