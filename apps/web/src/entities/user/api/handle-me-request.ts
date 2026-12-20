import { createErrorResponse } from "@/shared/api/index.server";

import { currentUser } from "../model/user";
import { NO_STORE_HEADERS } from "./no-store-headers";
import { hasSession } from "./session";

/** `GET /api/me` (the current user to a logged-in browser, ErrorCode.unauthorized to a guest). */
export async function handleMeRequest(): Promise<Response> {
  const response = (await hasSession())
    ? Response.json(currentUser)
    : createErrorResponse({ code: "unauthorized" });
  response.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
  return response;
}
