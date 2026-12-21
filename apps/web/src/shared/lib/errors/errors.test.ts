import { describe, expect, it } from "vitest";

import {
  ERROR_CODES,
  type ErrorCode,
  mapErrorCodeToHTTPStatus,
  isErrorCode,
} from "./errors";

const EXPECTED_STATUS = {
  not_found: 404,
  invalid_input: 400,
  unauthorized: 401,
  forbidden: 403,
  external_api_timeout: 504,
  external_api_unavailable: 502,
  external_api_invalid_response: 502,
  external_api_rejected_request: 500,
} as const satisfies Record<ErrorCode, number>;

describe("error code catalog", () => {
  it.each(ERROR_CODES.map((code) => [code, EXPECTED_STATUS[code]]))(
    "maps %s to HTTP %i",
    (code, status) => {
      expect(mapErrorCodeToHTTPStatus(code)).toBe(status);
    },
  );

  it.each(ERROR_CODES)("recognizes %s", (code) => {
    expect(isErrorCode(code)).toBe(true);
  });

  it.each([["unknown_code"], ["NOT_FOUND"], [""], [404], [null], [undefined]])(
    "rejects %j",
    (value) => {
      expect(isErrorCode(value)).toBe(false);
    },
  );
});
