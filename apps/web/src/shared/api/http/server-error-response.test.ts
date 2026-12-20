import { describe, expect, it } from "vitest";

import { createErrorResponse } from "./server-error-response";

describe("createErrorResponse", () => {
  it("sends the error with its status", async () => {
    const error = { code: "invalid_input" } as const;

    const response = createErrorResponse(error);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error });
  });
});
