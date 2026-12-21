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

/** A user as JSONPlaceholder sends it, with every field and contact. */
export function buildUserResponse(fields: { id?: number; name?: string } = {}) {
  return {
    id: 1,
    name: "Leanne Graham",
    username: "Bret",
    email: "Sincere@april.biz",
    address: {
      street: "Kulas Light",
      suite: "Apt. 556",
      city: "Gwenborough",
      zipcode: "92998-3874",
      geo: { lat: "-37.3159", lng: "81.1496" },
    },
    phone: "1-770-736-8031 x56442",
    website: "hildegard.org",
    company: {
      name: "Romaguera-Crona",
      catchPhrase: "Multi-layered client-server neural-net",
      bs: "harness real-time e-markets",
    },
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
