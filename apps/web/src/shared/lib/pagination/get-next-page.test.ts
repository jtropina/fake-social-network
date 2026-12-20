import { describe, expect, it } from "vitest";

import { getNextPage } from "./get-next-page";

const PAGE_SIZE = 12;

describe("getNextPage", () => {
  it("returns the next page while records are left", () => {
    expect(getNextPage({ page: 1, pageSize: PAGE_SIZE }, PAGE_SIZE + 1)).toBe(
      2,
    );
  });

  it("returns undefined after the last full page", () => {
    expect(
      getNextPage({ page: 2, pageSize: PAGE_SIZE }, PAGE_SIZE * 2),
    ).toBeUndefined();
  });

  it("returns undefined after the last short page", () => {
    expect(getNextPage({ page: 9, pageSize: PAGE_SIZE }, 100)).toBeUndefined();
  });

  it("returns undefined for an empty list", () => {
    expect(getNextPage({ page: 1, pageSize: PAGE_SIZE }, 0)).toBeUndefined();
  });
});
