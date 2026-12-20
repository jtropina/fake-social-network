import { describe, expect, it } from "vitest";

import { getNextPostsPage, POSTS_PAGE_SIZE } from "./posts-page";

describe("getNextPostsPage", () => {
  it("returns the next page while posts are left", () => {
    expect(getNextPostsPage(1, POSTS_PAGE_SIZE + 1)).toBe(2);
  });

  it("returns undefined after the last full page", () => {
    expect(getNextPostsPage(2, POSTS_PAGE_SIZE * 2)).toBeUndefined();
  });

  it("returns undefined after the last short page", () => {
    expect(getNextPostsPage(9, 100)).toBeUndefined();
  });

  it("returns undefined for an empty list", () => {
    expect(getNextPostsPage(1, 0)).toBeUndefined();
  });
});
