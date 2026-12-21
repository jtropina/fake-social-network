import { describe, expect, it } from "vitest";

import { err, ok, type Result } from "./result";

describe("Result", () => {
  it("ok holds a value", () => {
    const result: Result<number, string> = ok(1);

    expect(result).toStrictEqual({ ok: true, value: 1 });
  });

  it("err holds an error", () => {
    const result: Result<number, string> = err("broken");

    expect(result).toStrictEqual({ ok: false, error: "broken" });
  });

  it("survives a JSON round trip: it crosses the server boundary as data", () => {
    const results = [ok({ id: 1 }), err({ code: "not_found" })];

    expect(JSON.parse(JSON.stringify(results))).toEqual(results);
  });
});
