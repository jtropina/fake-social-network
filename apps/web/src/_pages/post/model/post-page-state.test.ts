import { describe, expect, it } from "vitest";

import type { Comment } from "@/entities/comment";
import type { PostWithAuthor } from "@/shared/api";
import { err, ok } from "@/shared/lib/result";

import { getPostPageState } from "./post-page-state";

const POST: PostWithAuthor = {
  post: { id: 7, authorId: 2, title: "Title", body: "Text" },
  author: { id: 2, name: "Ervin Howell" },
};
const COMMENT: Comment = {
  postId: 7,
  id: 1,
  title: "Title",
  email: "guest@example.com",
  body: "Text",
};
const COMMENTS_FAILED = err({ code: "external_api_unavailable" } as const);

const UNKNOWN_POST_CODES = [
  "external_api_timeout",
  "external_api_unavailable",
  "external_api_rejected_request",
] as const;

describe("getPostPageState", () => {
  it.each([
    ["with comments", ok([COMMENT]), [COMMENT]],
    ["without comments", ok([]), []],
    ["whose comments failed", COMMENTS_FAILED, undefined],
  ])("shows a post %s", (_name, commentsResponse, comments) => {
    expect(getPostPageState(ok(POST), commentsResponse)).toEqual({
      type: "ready",
      post: POST,
      comments,
    });
  });

  it.each([
    ["an empty list", ok([])],
    ["a failure", COMMENTS_FAILED],
  ])("finds no post by its 404, comments are %s", (_name, commentsResponse) => {
    expect(
      getPostPageState(err({ code: "not_found" }), commentsResponse),
    ).toEqual({ type: "post_not_exist" });
  });

  it.each([
    ["an empty list", ok([]), []],
    ["a failure", COMMENTS_FAILED, undefined],
  ])(
    "knows that a post with a broken body exists, comments are %s",
    (_name, commentsResponse, comments) => {
      expect(
        getPostPageState(
          err({ code: "external_api_invalid_response" }),
          commentsResponse,
        ),
      ).toEqual({ type: "ready", post: undefined, comments });
    },
  );

  describe.each(UNKNOWN_POST_CODES)("post failed with %s", (code) => {
    it("shows the comments: they prove that the post exists", () => {
      expect(getPostPageState(err({ code }), ok([COMMENT]))).toEqual({
        type: "ready",
        post: undefined,
        comments: [COMMENT],
      });
    });

    it.each([
      ["an empty list", ok([])],
      ["a failure", COMMENTS_FAILED],
    ])(
      "doesn't know if the post exists, comments are %s",
      (_name, commentsResponse) => {
        expect(getPostPageState(err({ code }), commentsResponse)).toEqual({
          type: "data_source_unavailable",
        });
      },
    );
  });
});
