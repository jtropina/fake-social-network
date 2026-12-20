import { describe, expect, it } from "vitest";

import { buildPostResponse } from "@/shared/api/index.testing";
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
    const postResponse = buildPostResponse({ userId: 2, id: 13 });
    respondToFetch((request) =>
      request.url ===
      `${API}/posts?userId_ne=${excludeAuthorId}&_page=${page}&_limit=12`
        ? Response.json([postResponse], {
            headers: { "X-Total-Count": String(total) },
          })
        : undefined,
    );

    const response = await requestPosts(
      `page=${page}&excludeAuthorId=${excludeAuthorId}`,
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      items: [{ id: postResponse.id, authorId: postResponse.userId }],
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
