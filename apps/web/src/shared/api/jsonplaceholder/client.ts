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
