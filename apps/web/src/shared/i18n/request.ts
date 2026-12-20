import type { Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

import { LOCALE_COOKIE, type Locale, TIME_ZONE } from "./config";
import { parseLocale } from "./locale";

/** Messages with the keys of the English dictionary and any text */
type Dictionary<T = Messages> = {
  [K in keyof T]: T[K] extends string ? string : Dictionary<T[K]>;
};

// A request loads only the dictionary of its locale.
const DICTIONARIES = {
  en: () => import("./messages/en.json"),
  ru: () => import("./messages/ru.json"),
} satisfies Record<Locale, () => Promise<{ default: Dictionary }>>;

// next-intl reads this per request, both on the server and for the browser.
// Locale: the chosen one from the cookie, else the browser's preferred one.
export default getRequestConfig(async () => {
  const locale = parseLocale(
    (await cookies()).get(LOCALE_COOKIE)?.value,
    (await headers()).get("accept-language"),
  );
  const { default: messages } = await DICTIONARIES[locale]();
  return {
    locale,
    timeZone: TIME_ZONE,
    // Messages holds the English text: next-intl parses arguments from it.
    // Other dictionaries have the same keys and arguments (Dictionary type,
    // dictionaries test), only their text differs.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- see above
    messages: messages as Messages,
  };
});
