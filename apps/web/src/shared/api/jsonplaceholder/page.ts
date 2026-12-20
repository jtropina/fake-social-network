import { z } from "zod";

import { err, ok, type Result } from "@/shared/lib/result";

import { type ExternalApiErrorCode, fetchOnServer } from "../http/server-fetch";
import { createJsonPlaceholderUrl, type JsonPlaceholderFilter } from "./client";

/**
 * @prop total - records in the whole filtered list
 */
export type Page<T> = { items: T[]; total: number };

/**
 * @prop page - page number, from 1
 * @prop pageSize - records per page
 */
export type PageQuery = { page: number; pageSize: number };

/**
 * A page of records of type T, as the API sends them
 * @prop query - filters (see JsonPlaceholderFilter)
 * @prop revalidate - see ReadRequest
 */
type PageRequest<T> = PageQuery & {
  query?: JsonPlaceholderFilter<T>;
  revalidate: number;
};

/**
 * Loads one page of a list
 * - the API always sends X-Total-Count with `_page`
 * - a response without a valid X-Total-Count is invalid
 */
export async function fetchJsonPlaceholderPage<S extends z.ZodType>(
  path: string,
  itemSchema: S,
  { page, pageSize, query, revalidate }: PageRequest<z.input<S>>,
): Promise<Result<Page<z.output<S>>, ExternalApiErrorCode>> {
  const url = createJsonPlaceholderUrl(path, {
    ...query,
    _page: page,
    _limit: pageSize,
  });
  const response = await fetchOnServer(url, z.array(itemSchema), {
    revalidate,
  });
  if (!response.ok) return response;
  const total = response.value.headers.get("X-Total-Count");
  return total !== null && /^\d+$/.test(total)
    ? ok({ items: response.value.data, total: Number(total) })
    : err({ code: "external_api_invalid_response" });
}
