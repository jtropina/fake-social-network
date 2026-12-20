import { describe, expect, it } from "vitest";

import {
  buildPostResponse,
  buildUserResponse,
} from "@/shared/api/index.testing";
import { respondToFetch } from "@/shared/lib/test";

import { handlePostsRequest } from "./handle-posts-request";

const API = "https://jsonplaceholder.typicode.com";

function requestPosts(query: string): Promise<Response> {
  return handlePostsRequest(new Request(`http://localhost/api/posts?${query}`));
}

describe("handlePostsRequest", () => {
  it("answers with a page of posts", async () => {
    const page = 2;
    const excludeAuthorId = 1;
    const total = 90;
    const user = buildUserResponse({ id: 2 });
    const postResponse = buildPostResponse({ userId: user.id, id: 13 });
    respondToFetch((request) =>
      request.url ===
      `${API}/posts?userId_ne=${excludeAuthorId}&_expand=user&_page=${page}&_limit=12`
        ? Response.json([{ ...postResponse, user }], {
            headers: { "X-Total-Count": String(total) },
          })
        : undefined,
    );

    const response = await requestPosts(
      `page=${page}&excludeAuthorId=${excludeAuthorId}`,
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      items: [
        {
          post: { id: postResponse.id, authorId: postResponse.userId },
          author: { id: user.id, name: user.name },
        },
      ],
      total,
    });
  });

  it.each([
    "",
    "page=0",
    "page=1.5",
    "page=abc",
    "page=1001",
    "page=1&excludeAuthorId=",
  ])("rejects the query %j", async (query) => {
    const response = await requestPosts(query);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "invalid_input" },
    });
  });

  it("passes an external API failure on", async () => {
    respondToFetch(() => new Response(null, { status: 503 }));

    const response = await requestPosts("page=1");

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: { code: "external_api_unavailable" },
    });
  });
});
