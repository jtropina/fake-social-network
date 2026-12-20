import { z } from "zod";

import type { Page, PageRequest } from "@/shared/lib/pagination";
import { err, ok, type Result } from "@/shared/lib/result";

import {
  type ExternalApiErrorCode,
  fetchOnServer,
  type ReadRequest,
} from "../http/server-fetch";
import {
  createJsonPlaceholderUrl,
  type JsonPlaceholderListQuery,
} from "./client";

/**
 * Loads one page of a list
 * - the API always sends X-Total-Count with `_page`
 * - a response without a valid X-Total-Count is invalid
 */
export async function fetchPageFromJsonPlaceholder<
  EntitySchema extends z.ZodType,
>(
  path: string,
  itemSchema: EntitySchema,
  pageRequest: PageRequest<JsonPlaceholderListQuery<z.input<EntitySchema>>> &
    ReadRequest,
): Promise<Result<Page<z.output<EntitySchema>>, ExternalApiErrorCode>> {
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
