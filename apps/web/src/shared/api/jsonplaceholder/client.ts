import type { z } from "zod";

import { ok, type Result } from "@/shared/lib/result";
import { createUrl, type SearchParams } from "@/shared/lib/url";

import {
  type ExternalApiErrorCode,
  fetchOnServer,
  type ReadRequest,
  type WriteRequest,
} from "../http/server-fetch";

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

export function createJsonPlaceholderUrl(
  path: string,
  query: JsonPlaceholderQuery = {},
): URL {
  return createUrl(JSON_PLACEHOLDER_URL, path, query);
}

/** Calls JSONPlaceholder and returns the body checked with the schema. */
export async function fetchJsonPlaceholder<S extends z.ZodType>(
  path: string,
  schema: S,
  request: ReadRequest | WriteRequest,
): Promise<Result<z.output<S>, ExternalApiErrorCode>> {
  const response = await fetchOnServer(
    createJsonPlaceholderUrl(path),
    schema,
    request,
  );
  return response.ok ? ok(response.value.data) : response;
}
