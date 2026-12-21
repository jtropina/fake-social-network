import {
  createErrorResponse,
  isSameOriginRequest,
} from "@/shared/api/index.server";

import { NO_STORE_HEADERS } from "./no-store-headers";
import { endSession, startSession } from "./session";

/**
 * Runs a session change for a request from the site's own pages.
 * - Another site gets ErrorCode.forbidden, the session stays as it is.
 * @param changeSession - starts or ends the session
 */
async function changeSessionOnRequest(
  request: Request,
  changeSession: () => Promise<void>,
): Promise<Response> {
  if (!isSameOriginRequest(request)) {
    const response = createErrorResponse({ code: "forbidden" });
    response.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return response;
  }
  await changeSession();
  return new Response(null, { status: 204, headers: NO_STORE_HEADERS });
}

/** `POST /api/session` (logs the browser in as the current user, a fake login without a password). */
export function handleLogInRequest(request: Request): Promise<Response> {
  return changeSessionOnRequest(request, startSession);
}

/** `DELETE /api/session` (logs the browser out). */
export function handleLogOutRequest(request: Request): Promise<Response> {
  return changeSessionOnRequest(request, endSession);
}
