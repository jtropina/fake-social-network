import { describe, expect, it } from "vitest";

import type { PostWithAuthor } from "@/shared/api";
import { err, ok } from "@/shared/lib/result";

import { getPostTitle } from "./get-post-title";

const POST: PostWithAuthor = {
  post: { id: 7, authorId: 2, title: "Post title", body: "Text" },
  author: { id: 2, name: "Ervin Howell" },
};
const OPTIONS = {
  formatTitle: (postTitle: string) => `Comments: ${postTitle}`,
  notFoundTitle: "Not found",
};

describe("getPostTitle", () => {
  it("formats the title of a loaded post", () => {
    expect(getPostTitle(ok(POST), OPTIONS)).toBe("Comments: Post title");
  });

  it("gives a missing post only the title of the not found page", () => {
    expect(getPostTitle(err({ code: "not_found" }), OPTIONS)).toBe("Not found");
  });

  it.each([
    "external_api_timeout",
    "external_api_unavailable",
    "external_api_invalid_response",
    "external_api_rejected_request",
  ] as const)("gives no title when the request fails with %s", (code) => {
    expect(getPostTitle(err({ code }), OPTIONS)).toBeUndefined();
  });
});
