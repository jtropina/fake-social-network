import { vi } from "vitest";

/**
 * Returns the response for a request, or `undefined` to leave it to the next
 * responder. A request that no responder handles fails the test.
 */
export type FetchResponder = (
  request: Request,
) => Response | undefined | Promise<Response | undefined>;

let responders: FetchResponder[] = [];
let unhandled: string[] = [];

async function firstResponse(
  request: Request,
  index = 0,
): Promise<Response | undefined> {
  const responder = responders[index];
  if (responder === undefined) return undefined;
  return (
    (await responder(request.clone())) ?? firstResponse(request, index + 1)
  );
}

async function guardedFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const request = new Request(input, init);
  const response = await firstResponse(request);
  if (response !== undefined) return response;
  const description = `${request.method} ${request.url}`;
  unhandled.push(description);
  throw new TypeError(`No test response for ${description}`);
}

/** Replaces `fetch` with the guard. Runs before each test. */
export function startFetchGuard(): void {
  responders = [];
  unhandled = [];
  vi.stubGlobal("fetch", vi.fn(guardedFetch));
}

/** Adds a responder for the current test. */
export function respondToFetch(responder: FetchResponder): void {
  responders.push(responder);
}

/**
 * Throws if the test sent a request without a response. Runs after each test,
 * because code under test may turn the rejection into an expected error.
 */
export function assertNoUnhandledFetch(): void {
  if (unhandled.length === 0) return;
  const requests = unhandled;
  unhandled = [];
  throw new Error(
    ["Requests without a test response:", ...requests].join("\n"),
  );
}
