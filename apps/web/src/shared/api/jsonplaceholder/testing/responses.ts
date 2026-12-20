import type { z } from "zod";

import type { commentSchema, postSchema } from "../schemas";

/** A post as JSONPlaceholder sends it. */
export function buildPostResponse(
  fields: Partial<z.input<typeof postSchema>> = {},
): z.input<typeof postSchema> {
  return {
    userId: 1,
    id: 1,
    title: "sunt aut facere repellat",
    body: "quia et suscipit\nsuscipit recusandae",
    ...fields,
  };
}

/** A comment as JSONPlaceholder sends it. */
export function buildCommentResponse(
  fields: Partial<z.input<typeof commentSchema>> = {},
): z.input<typeof commentSchema> {
  return {
    postId: 1,
    id: 1,
    name: "id labore ex et quam laborum",
    email: "Eliseo@gardner.biz",
    body: "laudantium enim quasi\nest quidem magnam",
    ...fields,
  };
}
