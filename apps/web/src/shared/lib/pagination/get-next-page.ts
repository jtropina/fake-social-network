import type { PageQuery } from "./page";

/**
 * Returns the number of the page after `page`
 * (`undefined` when it was the last one)
 *
 * @param total - records in the whole list
 */
export function getNextPage(
  { page, pageSize }: PageQuery,
  total: number,
): number | undefined {
  return page * pageSize < total ? page + 1 : undefined;
}
