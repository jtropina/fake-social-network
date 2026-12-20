import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import { fetchPost, fetchPostsPage } from "./posts";
import { buildPostResponse } from "./testing/responses";

const API = "https://jsonplaceholder.typicode.com";

function getRevalidate(): unknown {
  return vi.mocked(fetch).mock.calls[0]?.[1]?.next?.revalidate;
}

describe("fetchPostsPage", () => {
  it("asks for a page without the excluded author", async () => {
    const query = { page: 2, pageSize: 12, excludeAuthorId: 1 };
    respondToFetch((request) =>
      request.url ===
      `${API}/posts?userId_ne=${query.excludeAuthorId}&_page=${query.page}&_limit=${query.pageSize}`
        ? Response.json([], { headers: { "X-Total-Count": "90" } })
        : undefined,
    );

    const result = await fetchPostsPage(query);

    expect(result.ok).toBe(true);
    expect(getRevalidate()).toBe(600);
  });

  it("asks for all authors without an excluded one", async () => {
    const query = { page: 1, pageSize: 12 };
    respondToFetch((request) =>
      request.url ===
      `${API}/posts?_page=${query.page}&_limit=${query.pageSize}`
        ? Response.json([], { headers: { "X-Total-Count": "100" } })
        : undefined,
    );

    const result = await fetchPostsPage(query);

    expect(result.ok).toBe(true);
  });

  it("returns the posts and the total", async () => {
    const total = 90;
    const response = buildPostResponse({ userId: 2, id: 13 });
    respondToFetch(() =>
      Response.json([response], {
        headers: { "X-Total-Count": String(total) },
      }),
    );

    const result = await fetchPostsPage({ page: 2, pageSize: 12 });

    expect(result).toEqual({
      ok: true,
      value: {
        items: [
          {
            id: response.id,
            authorId: response.userId,
            title: response.title,
            body: response.body,
          },
        ],
        total,
      },
    });
  });

  it.each([
    ["without X-Total-Count", {}],
    ["with a total that isn't a number", { "X-Total-Count": "many" }],
  ])("rejects a page %s", async (_case, headers) => {
    respondToFetch(() => Response.json([], { headers }));

    const result = await fetchPostsPage({ page: 1, pageSize: 12 });

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });
});

describe("fetchPost", () => {
  it("returns the post", async () => {
    const response = buildPostResponse({ userId: 3, id: 7 });
    respondToFetch((request) =>
      request.url === `${API}/posts/${response.id}`
        ? Response.json(response)
        : undefined,
    );

    const result = await fetchPost(response.id);

    expect(result).toEqual({
      ok: true,
      value: {
        id: response.id,
        authorId: response.userId,
        title: response.title,
        body: response.body,
      },
    });
    expect(getRevalidate()).toBe(3600);
  });

  it("returns not_found for a missing post", async () => {
    respondToFetch(() => Response.json({}, { status: 404 }));

    const result = await fetchPost(999);

    expect(result).toEqual({ ok: false, error: { code: "not_found" } });
  });
});
