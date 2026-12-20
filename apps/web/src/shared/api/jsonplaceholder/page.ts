import { z } from "zod";

import { err, ok, type Result } from "@/shared/lib/result";

import { type ExternalApiErrorCode, fetchOnServer } from "../http/server-fetch";
import { createJsonPlaceholderUrl, type JsonPlaceholderQuery } from "./client";

/**
 * @prop total - records in the whole filtered list
 */
export type Page<T> = { items: T[]; total: number };

/**
 * @prop page - page number, from 1
 * @prop limit - records per page
 * @prop query - filters (see JsonPlaceholderQuery)
 * @prop revalidate - see ReadRequest
 */
type PageRequest = {
  page: number;
  limit: number;
  query?: JsonPlaceholderQuery;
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
  { page, limit, query, revalidate }: PageRequest,
): Promise<Result<Page<z.output<S>>, ExternalApiErrorCode>> {
  const url = createJsonPlaceholderUrl(path, {
    ...query,
    _page: page,
    _limit: limit,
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
