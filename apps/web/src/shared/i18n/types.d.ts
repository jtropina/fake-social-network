import type { Locale } from "./config";
import type messages from "./messages/en.json";

// Unknown locales, namespaces and keys fail to compile. Arguments of a
// message are typed from en.d.json.ts, which the next-intl plugin generates.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
