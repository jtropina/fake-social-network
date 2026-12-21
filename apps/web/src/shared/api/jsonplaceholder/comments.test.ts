import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import { addPostComment, fetchPostComments } from "./comments";
import { buildCommentResponse } from "./testing/responses";

const POST_ID = 3;
const POST_COMMENTS_URL = `https://jsonplaceholder.typicode.com/posts/${POST_ID}/comments`;

describe("fetchPostComments", () => {
  it("returns the comments of the post", async () => {
    const response = buildCommentResponse({ postId: POST_ID, id: 11 });
    respondToFetch((request) =>
      request.url === POST_COMMENTS_URL ? Response.json([response]) : undefined,
    );

    const result = await fetchPostComments(POST_ID);

    expect(result).toEqual({
      ok: true,
      value: [
        {
          postId: POST_ID,
          id: response.id,
          title: response.name,
          email: response.email,
          body: response.body,
        },
      ],
    });
    expect(vi.mocked(fetch).mock.calls[0]?.[1]?.next?.revalidate).toBe(300);
  });

  it("returns an empty list", async () => {
    respondToFetch(() => Response.json([]));

    const result = await fetchPostComments(POST_ID);

    expect(result).toEqual({ ok: true, value: [] });
  });

  it("rejects a comment without an email", async () => {
    const { email: _email, ...comment } = buildCommentResponse();
    respondToFetch(() => Response.json([comment]));

    const result = await fetchPostComments(POST_ID);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });
});

describe("addPostComment", () => {
  const comment = {
    title: "Nice post",
    body: "Thanks for writing it",
    email: "Sincere@april.biz",
  };
  const sentBody = {
    name: comment.title,
    body: comment.body,
    email: comment.email,
  };

  it("sends the comment and returns it", async () => {
    respondToFetch(async (request) =>
      request.method === "POST" &&
      request.url === POST_COMMENTS_URL &&
      JSON.stringify(await request.json()) === JSON.stringify(sentBody)
        ? Response.json(
            { ...sentBody, postId: String(POST_ID), id: 501 },
            { status: 201 },
          )
        : undefined,
    );

    const result = await addPostComment(POST_ID, comment);

    expect(result).toEqual({
      ok: true,
      value: { ...comment, postId: POST_ID },
    });
  });

  it("rejects a post id that isn't a number", async () => {
    respondToFetch(() =>
      Response.json({ ...sentBody, postId: "abc", id: 501 }, { status: 201 }),
    );

    const result = await addPostComment(POST_ID, comment);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });
});
