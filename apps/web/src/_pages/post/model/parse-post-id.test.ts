import { describe, expect, it } from "vitest";

import { parsePostId } from "./parse-post-id";

describe("parsePostId", () => {
  it.each([
    ["1", 1],
    ["42", 42],
  ])("returns the id %j", (rawId, postId) => {
    expect(parsePostId(rawId)).toEqual({ ok: true, value: postId });
  });

  it.each(["", "0", "-1", "007", "1.5", "1e1", " 1", "abc"])(
    "returns not_found for %j",
    (rawId) => {
      expect(parsePostId(rawId)).toEqual({
        ok: false,
        error: { code: "not_found" },
      });
    },
  );
});
