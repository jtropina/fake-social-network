/** Query parameters as <name,value> entries  */
export type SearchParams = Record<string, string | number | undefined>;

/** Builds query parameters skipping keys without a value. */
function createSearchParams(query: SearchParams): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  return params;
}

/** Appends the path to the base path with exactly one slash between them. */
function joinPath(basePath: string, path: string): string {
  return path === ""
    ? basePath
    : `${basePath.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

/**
 * Builds a URL from a base, a path and query parameters
 * - A URL base gives a new URL (the base isn't changed).
 * - A string base gives a string, so it can be a relative path (`/api/posts`).
 * - The path is appended to the base path, not resolved against it.
 * - The query replaces the base's query; an empty query leaves no `?`.
 * @param base - absolute URL or base path, without a query
 * @param path - path after the base path
 * @param query - query parameters (see SearchParams)
 */
export function createUrl(base: URL, path?: string, query?: SearchParams): URL;
export function createUrl(
  base: string,
  path?: string,
  query?: SearchParams,
): string;
export function createUrl(
  base: URL | string,
  path = "",
  query: SearchParams = {},
): URL | string {
  const search = createSearchParams(query).toString();
  if (typeof base === "string") {
    const pathname = joinPath(base, path);
    return search === "" ? pathname : `${pathname}?${search}`;
  }
  const url = new URL(base);
  url.pathname = joinPath(url.pathname, path);
  url.search = search;
  return url;
}
