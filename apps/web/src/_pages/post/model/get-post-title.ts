import type { fetchPost } from "@/shared/api/index.server";

/**
 * @prop formatTitle - makes the tab title of a loaded post from its title
 * @prop notFoundTitle - the title of the not found page
 */
type PostTitleOptions = {
  formatTitle: (postTitle: string) => string;
  notFoundTitle: string;
};

/**
 * Tab title of a post page by the answer to the post's request
 * - A missing post gets the title of the not found page.
 * - Another failure gets no title: the page decides what stays.
 */
export function getPostTitle(
  postResult: Awaited<ReturnType<typeof fetchPost>>,
  { formatTitle, notFoundTitle }: PostTitleOptions,
): string | undefined {
  if (postResult.ok) return formatTitle(postResult.value.post.title);
  return postResult.error.code === "not_found" ? notFoundTitle : undefined;
}
