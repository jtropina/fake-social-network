import type { z } from "zod";

import { ok, type Result } from "@/shared/lib/result";
import { createSearchParams, type SearchParamsInit } from "@/shared/lib/url";

import {
  type ExternalApiErrorCode,
  fetchOnServer,
  type ReadRequest,
  type WriteRequest,
} from "../http/server-fetch";

const JSON_PLACEHOLDER_URL = "https://jsonplaceholder.typicode.com";

/**
 * Query parameters in json-server syntax (`undefined` leaves a key out)
 * - field value for an exact match (`userId=1`)
 * - field suffixes: `_ne`, `_gte`, `_lte`, `_like`
 * - service keys: `_page`, `_limit`, `_sort`, `_order`, `q`
 */
export type JsonPlaceholderQuery = SearchParamsInit;

export function createJsonPlaceholderUrl(
  path: string,
  query: JsonPlaceholderQuery = {},
): URL {
  const url = new URL(path, JSON_PLACEHOLDER_URL);
  url.search = createSearchParams(query).toString();
  return url;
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
