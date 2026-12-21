import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/shared/ui/button";
import { ErrorPage } from "@/shared/ui/error-page";
import { PageContainer } from "@/shared/ui/page-container";

/** Tab title of the not found page */
export async function generateNotFoundMetadata(): Promise<Metadata> {
  const t = await getTranslations("Error");
  return { title: t("notFound.title") };
}

export async function NotFoundPage() {
  const t = await getTranslations("Error");

  return (
    <PageContainer>
      <ErrorPage
        code={404}
        title={t("notFound.title")}
        text={t("notFound.text")}
        actions={<ButtonLink href="/">{t("homeLink")}</ButtonLink>}
      />
    </PageContainer>
  );
}
