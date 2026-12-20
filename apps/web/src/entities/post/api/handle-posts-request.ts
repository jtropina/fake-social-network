import { z } from "zod";

import { createErrorResponse, fetchPostsPage } from "@/shared/api/index.server";

import { POSTS_PAGE_SIZE } from "../model/posts-page";
import type { PostsRouteQuery } from "./posts-route";

// Only stops absurd numbers (JSONPlaceholder has 100 posts).
const MAX_PAGE = 1000;

const positiveIntSchema = z.coerce.number().int().positive();

const postsRouteQuerySchema = z.object({
  page: positiveIntSchema.max(MAX_PAGE),
  excludeAuthorId: positiveIntSchema.optional(),
}) satisfies z.ZodType<PostsRouteQuery>;

/** `GET /api/posts?page&excludeAuthorId` (a page of posts for the browser). */
export async function handlePostsRequest(request: Request): Promise<Response> {
  const query = postsRouteQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!query.success) return createErrorResponse({ code: "invalid_input" });
  const page = await fetchPostsPage({
    ...query.data,
    pageSize: POSTS_PAGE_SIZE,
  });
  return page.ok ? Response.json(page.value) : createErrorResponse(page.error);
}
