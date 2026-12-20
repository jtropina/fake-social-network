import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import { AppRequestError, fetchInBrowser } from "./browser-fetch";
import { createErrorResponse } from "./error-response";

// An absolute URL (Node's fetch doesn't resolve a path like the browser).
const ROUTE = "http://localhost/api/records";

describe("fetchInBrowser", () => {
  it("returns the body", async () => {
    const records = [{ id: 1 }];
    respondToFetch((request) =>
      request.url === ROUTE ? Response.json(records) : undefined,
    );

    await expect(fetchInBrowser(ROUTE)).resolves.toEqual(records);
  });

  it("stops at the caller's signal", async () => {
    const controller = new AbortController();
    respondToFetch(() => Response.json([]));

    await fetchInBrowser(ROUTE, controller.signal);
    const signal = vi.mocked(fetch).mock.calls[0]?.[1]?.signal;
    controller.abort();

    expect(signal?.aborted).toBe(true);
  });

  it("throws the error code the route handler sent", async () => {
    const error = { code: "external_api_timeout" } as const;
    respondToFetch(() => createErrorResponse(error));

    const failure = fetchInBrowser(ROUTE);

    await expect(failure).rejects.toBeInstanceOf(AppRequestError);
    await expect(failure).rejects.toMatchObject({ error });
  });

  const status = 500;
  it.each([
    [
      "an unknown code",
      Response.json({ error: { code: "teapot" } }, { status }),
    ],
    ["a body without an error", Response.json({}, { status })],
    ["a body that isn't JSON", new Response("<html>", { status })],
  ])("throws a plain error for %s", async (_case, response) => {
    respondToFetch(() => response);

    const failure = fetchInBrowser(ROUTE);

    await expect(failure).rejects.toThrow(`status ${status}`);
    await expect(failure).rejects.not.toBeInstanceOf(AppRequestError);
  });
});
