import { describe, expect, it } from "vitest";

import { createPostsRoutePath } from "./posts-route";

describe("createPostsRoutePath", () => {
  it("adds the page", () => {
    const page = 2;

    expect(createPostsRoutePath({ page })).toBe(`/api/posts?page=${page}`);
  });

  it("adds the excluded author", () => {
    const page = 1;
    const excludeAuthorId = 1;

    expect(createPostsRoutePath({ page, excludeAuthorId })).toBe(
      `/api/posts?page=${page}&excludeAuthorId=${excludeAuthorId}`,
    );
  });
});
