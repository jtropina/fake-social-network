import { describe, expect, it, vi } from "vitest";

import { respondToFetch } from "@/shared/lib/test";

import { fetchPost, fetchPostsPage } from "./posts";
import { buildPostResponse, buildUserResponse } from "./testing/responses";

const API = "https://jsonplaceholder.typicode.com";

function getRevalidate(): unknown {
  return vi.mocked(fetch).mock.calls[0]?.[1]?.next?.revalidate;
}

describe("fetchPostsPage", () => {
  it("asks for a page without the excluded author", async () => {
    const query = { page: 2, pageSize: 12, excludeAuthorId: 1 };
    respondToFetch((request) =>
      request.url ===
      `${API}/posts?userId_ne=${query.excludeAuthorId}&_expand=user&_page=${query.page}&_limit=${query.pageSize}`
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
      `${API}/posts?_expand=user&_page=${query.page}&_limit=${query.pageSize}`
        ? Response.json([], { headers: { "X-Total-Count": "100" } })
        : undefined,
    );

    const result = await fetchPostsPage(query);

    expect(result.ok).toBe(true);
  });

  it("returns the posts with their authors and the total", async () => {
    const total = 90;
    const user = buildUserResponse({ id: 2, name: "Ervin Howell" });
    const response = buildPostResponse({ userId: user.id, id: 13 });
    respondToFetch(() =>
      Response.json([{ ...response, user }], {
        headers: { "X-Total-Count": String(total) },
      }),
    );

    const result = await fetchPostsPage({ page: 2, pageSize: 12 });

    // Strict: the author keeps only id and name (no email or other contacts)
    expect(result).toStrictEqual({
      ok: true,
      value: {
        items: [
          {
            post: {
              id: response.id,
              authorId: response.userId,
              title: response.title,
              body: response.body,
            },
            author: { id: user.id, name: user.name },
          },
        ],
        total,
      },
    });
  });

  it("rejects a post without its author", async () => {
    respondToFetch(() =>
      Response.json([buildPostResponse()], {
        headers: { "X-Total-Count": "1" },
      }),
    );

    const result = await fetchPostsPage({ page: 1, pageSize: 12 });

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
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
  it("returns the post with its author", async () => {
    const user = buildUserResponse({ id: 3, name: "Clementine Bauch" });
    const response = buildPostResponse({ userId: user.id, id: 7 });
    respondToFetch((request) =>
      request.url === `${API}/posts/${response.id}?_expand=user`
        ? Response.json({ ...response, user })
        : undefined,
    );

    const result = await fetchPost(response.id);

    // Strict: the author keeps only id and name (no email or other contacts)
    expect(result).toStrictEqual({
      ok: true,
      value: {
        post: {
          id: response.id,
          authorId: response.userId,
          title: response.title,
          body: response.body,
        },
        author: { id: user.id, name: user.name },
      },
    });
    expect(getRevalidate()).toBe(3600);
  });

  it("rejects a post without its author", async () => {
    respondToFetch(() => Response.json(buildPostResponse()));

    const result = await fetchPost(1);

    expect(result).toEqual({
      ok: false,
      error: { code: "external_api_invalid_response" },
    });
  });

  it("returns not_found for a missing post", async () => {
    respondToFetch(() => Response.json({}, { status: 404 }));

    const result = await fetchPost(999);

    expect(result).toEqual({ ok: false, error: { code: "not_found" } });
  });
});
