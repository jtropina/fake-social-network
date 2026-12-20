import { describe, expect, it } from "vitest";

import { createSearchParams } from "./create-search-params";

describe("createSearchParams", () => {
  it("keeps the keys in order", () => {
    expect(createSearchParams({ page: 2, sort: "title" }).toString()).toBe(
      "page=2&sort=title",
    );
  });

  it("leaves out a key without a value", () => {
    expect(createSearchParams({ page: 1, author: undefined }).toString()).toBe(
      "page=1",
    );
  });

  it("keeps zero and an empty string", () => {
    expect(createSearchParams({ offset: 0, q: "" }).toString()).toBe(
      "offset=0&q=",
    );
  });
});
