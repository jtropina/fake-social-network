/** Headers of responses that depend on the browser's cookie (caches must not keep them) */
export const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;
