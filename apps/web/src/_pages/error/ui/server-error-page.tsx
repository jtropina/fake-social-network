"use client";

import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ErrorInfo } from "next/error";
import { formatPageTitle } from "@/shared/config";
import { Button, ButtonLink } from "@/shared/ui/button";
import { ErrorPage } from "@/shared/ui/error-page";
import { PageContainer } from "@/shared/ui/page-container";

type ServerErrorPageProps = Pick<ErrorInfo, "retry">;

export function ServerErrorPage({ retry }: ServerErrorPageProps) {
  const t = useTranslations("Error");

  return (
    <PageContainer>
      {/* A Client Component can't export metadata: React puts this into <head> */}
      <title>{formatPageTitle(t("serverError.title"))}</title>
      <ErrorPage
        code={500}
        title={t("serverError.title")}
        text={t("serverError.text")}
        actions={
          <>
            <Button icon={<RotateCw />} onPress={retry}>
              {t("retry")}
            </Button>
            <ButtonLink href="/">{t("homeLink")}</ButtonLink>
          </>
        }
      />
    </PageContainer>
  );
}
