import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { respondToFetch } from "@/shared/lib/test";

import { EXTERNAL_API_TIMEOUT_MS, fetchOnServer } from "./server-fetch";

const URL_OF_RECORD = new URL("https://api.example.com/records/1");
const recordSchema = z.object({ id: z.number() });
const READ = { revalidate: 60 };

function getFetchInit(): RequestInit | undefined {
  return vi.mocked(fetch).mock.calls[0]?.[1];
}

describe("fetchOnServer", () => {
  it("returns the body checked with the schema and the headers", async () => {
    const record = { id: 1 };
    const totalCount = "7";
    respondToFetch(() =>
      Response.json(record, { headers: { "X-Total-Count": totalCount } }),
    );

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result.ok && result.value.data).toEqual(record);
    expect(result.ok && result.value.headers.get("X-Total-Count")).toBe(
      totalCount,
    );
  });

  it("reads with GET, the cache lifetime and the timeout", async () => {
    const revalidate = 600;
    respondToFetch((request) =>
      request.method === "GET" && request.url === URL_OF_RECORD.href
        ? Response.json({ id: 1 })
        : undefined,
    );

    await fetchOnServer(URL_OF_RECORD, recordSchema, { revalidate });

    expect(getFetchInit()).toMatchObject({ next: { revalidate } });
    expect(getFetchInit()?.signal).toBeInstanceOf(AbortSignal);
  });

  it("sends a write body as JSON without caching", async () => {
    const method = "POST";
    const body = { title: "t" };
    respondToFetch(async (request) =>
      request.method === method &&
      request.headers.get("Content-Type") === "application/json" &&
      JSON.stringify(await request.json()) === JSON.stringify(body)
        ? Response.json({ id: 1 }, { status: 201 })
        : undefined,
    );

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, {
      method,
      body,
    });

    expect(result.ok).toBe(true);
    expect(getFetchInit()).not.toHaveProperty("next");
  });

  it.each([
    [404, "not_found"],
    [429, "external_api_unavailable"],
    [500, "external_api_unavailable"],
    [503, "external_api_unavailable"],
  ] as const)("maps status %i to %s", async (status, code) => {
    respondToFetch(() => Response.json({}, { status }));

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result).toEqual({ ok: false, error: { code } });
  });

  it.each([400, 401, 403, 422, 428, 499])(
    "returns an error and logs status %i (the request is wrong)",
    async (status) => {
      const logError = vi.spyOn(console, "error").mockReturnValue();
      respondToFetch(() => Response.json({}, { status }));

      const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

      expect(result).toEqual({
        ok: false,
        error: { code: "external_api_rejected_request" },
      });
      expect(logError).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining(`status ${status}`),
      );
    },
  );

  it("rejects a body that doesn't match the schema", async () => {
    respondToFetch(() => Response.json({ id: "1" }));

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });

  it("rejects a body that isn't JSON", async () => {
    respondToFetch(() => new Response("<html>"));

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });

  it("maps a timeout", async () => {
    respondToFetch(() => {
      throw new DOMException(
        `No response in ${EXTERNAL_API_TIMEOUT_MS} ms`,
        "TimeoutError",
      );
    });

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_timeout" },
    });
  });

  it("maps a network failure", async () => {
    respondToFetch(() => {
      throw new TypeError("fetch failed");
    });

    const result = await fetchOnServer(URL_OF_RECORD, recordSchema, READ);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_unavailable" },
    });
  });

  it("rethrows other errors", async () => {
    const bug = new RangeError("bug");
    respondToFetch(() => {
      throw bug;
    });

    await expect(fetchOnServer(URL_OF_RECORD, recordSchema, READ)).rejects.toBe(
      bug,
    );
  });
});
