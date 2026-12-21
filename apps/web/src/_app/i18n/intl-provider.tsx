import type { Messages } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";

import { pickMessages } from "@/shared/i18n";

/** Namespaces that client components use. The rest stay on the server. */
const CLIENT_NAMESPACES = [
  "ThemeToggle",
  "LocaleSelect",
  "Home",
  "Post",
  "Error",
  "PostFeed",
  "User",
  "CommentForm",
  "CommentList",
  "Session",
] as const satisfies readonly (keyof Messages)[];

type IntlProviderProps = Readonly<{ children: ReactNode }>;

/**
 * Gives client components the locale and time zone of the request, and the
 * messages of the client namespaces.
 */
export async function IntlProvider({ children }: IntlProviderProps) {
  const messages = pickMessages(await getMessages(), CLIENT_NAMESPACES);
  return (
    <NextIntlClientProvider messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
