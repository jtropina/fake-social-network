import type { Viewport } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Schibsted_Grotesk } from "next/font/google";
import { currentUser, UserBadge } from "@/entities/user";
import { hasSession } from "@/entities/user/index.server";
import { LocaleSelect } from "@/features/locale-select";
import { LoginButton, LogoutButton } from "@/features/session";
import { ThemeToggle } from "@/features/theme-toggle";
import { SITE_NAME_ACCENT, SITE_NAME_REST } from "@/shared/config";
import { ToastRegion } from "@/shared/ui/toast";
import { Header } from "@/widgets/header";

import { IntlProvider } from "../i18n/intl-provider";
import { QueryProvider } from "../query/query-provider";
import { RouterProvider } from "../router/router-provider";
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
  const t = await getTranslations("Toast");
  const isLoggedIn = await hasSession();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${schibstedGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <IntlProvider>
          <ThemeProvider>
            <QueryProvider>
              <RouterProvider>
                <Header
                  siteNameAccent={SITE_NAME_ACCENT}
                  siteName={SITE_NAME_REST}
                >
                  <div className="flex flex-wrap items-center justify-end gap-x-16 gap-y-12">
                    <LocaleSelect />
                    <ThemeToggle />
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-16 gap-y-12">
                    {isLoggedIn ? (
                      <>
                        <UserBadge
                          type="user"
                          userId={currentUser.id}
                          name={currentUser.name}
                          email={currentUser.email}
                        />
                        <LogoutButton />
                      </>
                    ) : (
                      <LoginButton />
                    )}
                  </div>
                </Header>
                {children}
                <ToastRegion label={t("regionLabel")} closeLabel={t("close")} />
              </RouterProvider>
            </QueryProvider>
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
}
