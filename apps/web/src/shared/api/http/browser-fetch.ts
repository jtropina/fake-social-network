import {
  type AppError,
  type ErrorCode,
  isErrorCode,
} from "@/shared/lib/errors";

// Longer than the server's own timeout for the external API it calls.
const APP_REQUEST_TIMEOUT_MS = 10_000;
export const MAX_REQUEST_RETRIES = 3;

const TRANSIENT_CODES: ReadonlySet<ErrorCode> = new Set([
  "external_api_timeout",
  "external_api_unavailable",
] satisfies ErrorCode[]);

/**
 * An expected error from a route handler of the app
 * (thrown, because TanStack Query needs a rejected query function)
 */
export class AppRequestError extends Error {
  readonly error: AppError;

  constructor(error: AppError) {
    super(`Request failed: ${error.code}`);
    this.name = "AppRequestError";
    this.error = error;
  }
}

function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

/** Reads the error a route handler sent (`undefined` for any other body). */
async function readAppError(response: Response): Promise<AppError | undefined> {
  const body: unknown = await response.json().catch(() => undefined);
  const error = isObject(body) && "error" in body ? body.error : undefined;
  return isObject(error) && "code" in error && isErrorCode(error.code)
    ? { code: error.code }
    : undefined;
}

/**
 * Reads JSON from a route handler of the app, never from an external API
 * - waits at most APP_REQUEST_TIMEOUT_MS
 * - throws AppRequestError for an error code the handler sent
 * - throws a plain error for any other failure
 *
 * @param signal - cancels the request (TanStack Query passes one)
 */
export async function fetchInBrowser<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const timeout = AbortSignal.timeout(APP_REQUEST_TIMEOUT_MS);
  const response = await fetch(path, {
    signal: signal === undefined ? timeout : AbortSignal.any([signal, timeout]),
  });
  if (!response.ok) {
    const appError = await readAppError(response);
    if (appError !== undefined) throw new AppRequestError(appError);
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }
  const body: unknown = await response.json();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the route handler is part of the app, and T is its response type
  return body as T;
}

// fetch rejects with a TypeError when the network fails.
function isNetworkFailure(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    (error instanceof DOMException && error.name === "TimeoutError")
  );
}

/**
 * Retries only a failure that can pass:
 * a timeout, an unavailable external API, a network failure
 * (a response without an error code is a bug in the app)
 */
export function canRetryRequest(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_REQUEST_RETRIES) return false;
  return error instanceof AppRequestError
    ? TRANSIENT_CODES.has(error.error.code)
    : isNetworkFailure(error);
}
