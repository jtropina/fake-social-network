/** Query parameters by name (`undefined` leaves a key out). */
export type SearchParamsInit = Record<string, string | number | undefined>;

/** Builds query parameters and leaves out keys without a value. */
export function createSearchParams(query: SearchParamsInit): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  return params;
}
