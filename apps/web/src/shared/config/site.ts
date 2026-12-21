// A name, not interface text: the same in every interface language.
export const SITE_NAME_ACCENT = "Fake";
export const SITE_NAME_REST = "social network";
export const SITE_NAME = `${SITE_NAME_ACCENT} ${SITE_NAME_REST}`;

/** Browser tab title: the page title, then the site name */
export function formatPageTitle(pageTitle: string): string {
  return `${pageTitle} | ${SITE_NAME}`;
}
