import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import {
  AppRequestError,
  canRetryRequest,
  fetchInBrowser,
  MAX_REQUEST_RETRIES,
} from "./browser-fetch";
import { createErrorResponse } from "./server-error-response";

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

describe("canRetryRequest", () => {
  it.each(["external_api_timeout", "external_api_unavailable"] as const)(
    "retries %s",
    (code) => {
      expect(canRetryRequest(0, new AppRequestError({ code }))).toBe(true);
    },
  );

  it.each([
    "not_found",
    "invalid_input",
    "external_api_invalid_response",
  ] as const)("doesn't retry %s", (code) => {
    expect(canRetryRequest(0, new AppRequestError({ code }))).toBe(false);
  });

  it("retries a network failure", () => {
    expect(canRetryRequest(0, new TypeError("Failed to fetch"))).toBe(true);
  });

  it("retries a timeout", () => {
    const timeout = new DOMException("Signal timed out", "TimeoutError");

    expect(canRetryRequest(0, timeout)).toBe(true);
  });

  it("doesn't retry a response without an error code", async () => {
    respondToFetch(() => new Response(null, { status: 500 }));

    const error: unknown = await fetchInBrowser(ROUTE).catch(
      (failure: unknown) => failure,
    );

    expect(canRetryRequest(0, error)).toBe(false);
  });

  it("doesn't retry a body that isn't JSON", async () => {
    respondToFetch(() => new Response("<html>"));

    const error: unknown = await fetchInBrowser(ROUTE).catch(
      (failure: unknown) => failure,
    );

    expect(canRetryRequest(0, error)).toBe(false);
  });

  it("doesn't retry a cancelled request", () => {
    const cancel = new DOMException("The operation was aborted", "AbortError");

    expect(canRetryRequest(0, cancel)).toBe(false);
  });

  it("stops after the last retry", () => {
    expect(
      canRetryRequest(MAX_REQUEST_RETRIES, new TypeError("Failed to fetch")),
    ).toBe(false);
  });
});
