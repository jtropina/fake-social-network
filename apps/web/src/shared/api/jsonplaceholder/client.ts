import { z } from "zod";

import { ok, err, type Result } from "@/shared/lib/result";
import { createUrl, type SearchParams } from "@/shared/lib/url";

import {
  type ExternalApiErrorCode,
  fetchOnServer,
  type ReadRequest,
  type WriteRequest,
} from "../http/server-fetch";
import type { Page, PageRequest } from "@/shared/lib/pagination";

const JSON_PLACEHOLDER_URL = new URL("https://jsonplaceholder.typicode.com");

/**
 * Query parameters in json-server syntax (`undefined` leaves a key out)
 * - field value for an exact match (`userId=1`)
 * - field suffixes: `_ne`, `_gte`, `_lte`, `_like`
 * - service keys: `_page`, `_limit`, `_sort`, `_order`, `q`
 */
export type JsonPlaceholderQuery = SearchParams;

type FilterOperator = "ne" | "gte" | "lte" | "like";

/** Fields of the record that a query parameter can hold. */
type FilterField<T> = {
  [K in keyof T & string]: T[K] extends string | number ? K : never;
}[keyof T & string];

/**
 * Filters by the fields of a record as the API sends it (`userId`, not `authorId`)
 * - `field` for an exact match, `field_<operator>` for a comparison
 * - `undefined` leaves a filter out
 */
export type JsonPlaceholderFilter<T> = {
  [K in FilterField<T> as K | `${K}_${FilterOperator}`]?:
    (T[K] & (string | number)) | undefined;
};

/** Parents a record links to by a `<parent>Id` field (`user` for `userId`). */
type ParentName<T> = {
  [K in keyof T & string]: K extends `${infer P}Id` ? P : never;
}[keyof T & string];

/**
 * Query of a list: filters and service keys
 * @prop _expand - embeds the parent record in each record
 */
export type JsonPlaceholderListQuery<T> = JsonPlaceholderFilter<T> & {
  _expand?: ParentName<T>;
};

/** Query of one record: only embeds its parent record. */
export type JsonPlaceholderItemQuery<T> = Pick<
  JsonPlaceholderListQuery<T>,
  "_expand"
>;

export function createJsonPlaceholderUrl(
  path: string,
  query: JsonPlaceholderQuery = {},
): URL {
  return createUrl(JSON_PLACEHOLDER_URL, path, query);
}

/** Calls JSONPlaceholder, returns the body checked with the ItemSchema. */
export async function requestToJsonPlaceholder<ItemSchema extends z.ZodType>(
  path: string,
  itemSchema: ItemSchema,
  request:
    | (ReadRequest & { query?: JsonPlaceholderItemQuery<z.input<ItemSchema>> })
    | WriteRequest,
): Promise<Result<z.output<ItemSchema>, ExternalApiErrorCode>> {
  const url = createJsonPlaceholderUrl(
    path,
    "query" in request ? request.query : undefined,
  );
  const response = await fetchOnServer(url, itemSchema, request);
  return response.ok ? ok(response.value.data) : response;
}

/**
 * Loads one page of a list, check list items with the ItemSchema
 * The API always sends X-Total-Count with `_page`,
 * response without a valid X-Total-Count is invalid.
 */
export async function fetchPageFromJsonPlaceholder<
  ItemSchema extends z.ZodType,
>(
  path: string,
  itemSchema: ItemSchema,
  pageRequest: PageRequest<JsonPlaceholderListQuery<z.input<ItemSchema>>> &
    ReadRequest,
): Promise<Result<Page<z.output<ItemSchema>>, ExternalApiErrorCode>> {
  const url = createJsonPlaceholderUrl(path, {
    ...pageRequest.query,
    _page: pageRequest.page,
    _limit: pageRequest.pageSize,
  });
  const response = await fetchOnServer(url, z.array(itemSchema), {
    revalidate: pageRequest.revalidate,
  });

  if (!response.ok) return response;

  const total = response.value.headers.get("X-Total-Count");
  return total !== null && /^\d+$/.test(total)
    ? ok({ items: response.value.data, total: Number(total) })
    : err({ code: "external_api_invalid_response" });
}
