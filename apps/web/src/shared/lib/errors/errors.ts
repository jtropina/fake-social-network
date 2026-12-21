export const ERROR_CODES = [
  "not_found",
  "invalid_input",
  "unauthorized", // no session
  "forbidden", // request from another site
  "external_api_timeout",
  "external_api_unavailable", // network error, 5xx, 429
  "external_api_invalid_response",
  "external_api_rejected_request", // another status, a bug in the app's request
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

const CODES: ReadonlySet<unknown> = new Set(ERROR_CODES);

export function isErrorCode(value: unknown): value is ErrorCode {
  return CODES.has(value);
}

/**
 * An expected error.
 * @prop fieldErrors - map <field_name: error_key>
 */
export type AppError = {
  code: ErrorCode;
  fieldErrors?: Record<string, string[]>;
};

const STATUS = {
  not_found: 404,
  invalid_input: 400,
  unauthorized: 401,
  forbidden: 403,
  external_api_timeout: 504,
  external_api_unavailable: 502,
  external_api_invalid_response: 502,
  external_api_rejected_request: 500,
} as const satisfies Record<ErrorCode, number>;

export function mapErrorCodeToHTTPStatus(
  code: ErrorCode,
): (typeof STATUS)[ErrorCode] {
  return STATUS[code];
}
