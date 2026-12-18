import { describe, expect, it } from "vitest";

import { assertNoUnhandledFetch, respondToFetch } from "./fetch-guard";

const URL_A = "https://api.example.test/a";
const URL_B = "https://api.example.test/b";

describe("fetch guard", () => {
  it("returns the response that the test gave", async () => {
    const body = { ok: true };
    respondToFetch((request) =>
      request.url === URL_A ? Response.json(body) : undefined,
    );

    const response = await fetch(URL_A);

    await expect(response.json()).resolves.toEqual(body);
    expect(() => assertNoUnhandledFetch()).not.toThrow();
  });

  it("passes the request to the responder", async () => {
    const sent = { method: "POST", body: "hello" };
    let seen: typeof sent | undefined;
    respondToFetch(async (request) => {
      seen = { method: request.method, body: await request.text() };
      return new Response(null, { status: 201 });
    });

    await fetch(URL_A, sent);

    expect(seen).toEqual(sent);
  });

  it("rejects a request that no responder handles", async () => {
    await expect(fetch(URL_B)).rejects.toThrow(`GET ${URL_B}`);

    expect(() => assertNoUnhandledFetch()).toThrow(`GET ${URL_B}`);
  });

  it("fails the test even when the rejection is caught", async () => {
    await fetch(URL_B, { method: "DELETE" }).catch(() => undefined);

    expect(() => assertNoUnhandledFetch()).toThrow(`DELETE ${URL_B}`);
  });

  it("forgets responders and requests from earlier tests", async () => {
    await expect(fetch(URL_A)).rejects.toThrow(`GET ${URL_A}`);

    expect(() => assertNoUnhandledFetch()).toThrow(/^[^\n]*\n[^\n]*$/);
  });
});
