import { z } from "zod";

const idSchema = z.number().int().positive();

function mapNameToTitle<T extends { name: string }>({ name, ...fields }: T) {
  return { ...fields, title: name };
}

export const postSchema = z
  .object({
    userId: idSchema,
    id: idSchema,
    title: z.string(),
    body: z.string(),
  })
  .transform(({ userId, ...post }) => ({ ...post, authorId: userId }));

export type Post = z.output<typeof postSchema>;

/** The other user fields (email, phone, address and so on) are dropped. */
const postAuthorSchema = z.object({ id: idSchema, name: z.string() });

/** A post with its author from `_expand=user`. */
export const postWithAuthorSchema = z
  .object({ ...postSchema.in.shape, user: postAuthorSchema })
  .transform(({ userId, user, ...post }) => ({
    post: { ...post, authorId: userId } satisfies Post,
    author: user,
  }));

export type PostWithAuthor = z.output<typeof postWithAuthorSchema>;

/**
 * @prop name - the comment's subject, not its author's name
 */
const commentFieldsSchema = z.object({
  postId: idSchema,
  id: idSchema,
  name: z.string(),
  email: z.string(),
  body: z.string(),
});

export const commentSchema = commentFieldsSchema.transform(mapNameToTitle);

export type PostComment = z.output<typeof commentSchema>;

/**
 * The answer to a new comment
 * - `postId` comes as a string from a nested route
 * - `id` is left out (the API gives every new comment the same one)
 */
export const createdCommentSchema = commentFieldsSchema
  .omit({ id: true })
  .extend({
    postId: z.union([
      idSchema,
      z.string().regex(/^\d+$/).transform(Number).pipe(idSchema),
    ]),
  })
  .transform(mapNameToTitle);

export type CreatedPostComment = z.output<typeof createdCommentSchema>;
