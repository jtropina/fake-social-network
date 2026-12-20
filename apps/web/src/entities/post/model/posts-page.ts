export const POSTS_PAGE_SIZE = 12;

/**
 * Returns the number of the page after `page`
 * (`undefined` when it was the last one)
 *
 * @param total - posts in the whole list
 */
export function getNextPostsPage(
  page: number,
  total: number,
): number | undefined {
  return page * POSTS_PAGE_SIZE < total ? page + 1 : undefined;
}
