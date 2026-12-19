import type { Viewport } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Schibsted_Grotesk } from "next/font/google";
import { currentUser, UserBadge } from "@/entities/user";
import { LocaleSelect } from "@/features/locale-select";
import { ThemeToggle } from "@/features/theme-toggle";
import { Header } from "@/widgets/header";

import { IntlProvider } from "../i18n/intl-provider";
import { ThemeProvider } from "../theme/theme-provider";
import "../styles/globals.css";

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const t = await getTranslations("Layout");

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${schibstedGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <IntlProvider>
          <ThemeProvider>
            <Header
              siteNameAccent={t("siteNameAccent")}
              siteName={t("siteName")}
            >
              <LocaleSelect />
              <ThemeToggle />
              {currentUser && (
                <UserBadge
                  type="user"
                  userId={currentUser.id}
                  name={currentUser.name}
                  email={currentUser.email}
                />
              )}
            </Header>
            {children}
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
}
