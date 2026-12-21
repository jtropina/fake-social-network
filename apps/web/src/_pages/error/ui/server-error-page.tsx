"use client";

import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ErrorInfo } from "next/error";
import { Button, ButtonLink } from "@/shared/ui/button";
import { ErrorPage } from "@/shared/ui/error-page";
import { PageContainer } from "@/shared/ui/page-container";

type ServerErrorPageProps = Pick<ErrorInfo, "retry">;

export function ServerErrorPage({ retry }: ServerErrorPageProps) {
  const t = useTranslations("Error");

  return (
    <PageContainer>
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
