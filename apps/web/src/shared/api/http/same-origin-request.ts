/**
 * Checks that a request came from the site's own pages (CSRF protection for
 * route handlers that change something).
 * - `Sec-Fetch-Site` first: every current browser sends it, and pages can't
 *   forge it.
 * - `Origin` for older browsers: it must match the request's own origin.
 * - A request without both headers is rejected (a very old browser may send a
 *   form from another site without them).
 */
export function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  if (fetchSite !== null) {
    return fetchSite === "same-origin";
  }
  return request.headers.get("Origin") === new URL(request.url).origin;
}
