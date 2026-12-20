import { describe, expect, it } from "vitest";

import { getQueryClient } from "./query-client";

describe("getQueryClient", () => {
  it("creates a client for each server render", () => {
    expect(getQueryClient()).not.toBe(getQueryClient());
  });

  it("retries only a failure that can pass", () => {
    const { retry } = getQueryClient().getDefaultOptions().queries ?? {};

    expect(typeof retry === "function" && retry(0, new TypeError())).toBe(true);
  });
});
