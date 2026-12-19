"use client";

import { RotateCw } from "lucide-react";
import type { ErrorInfo } from "next/error";
import { Button, ButtonLink } from "@/shared/ui/button";
import { ErrorPage } from "@/shared/ui/error-page";
import { PageContainer } from "@/shared/ui/page-container";
import { errorStrings } from "./strings";

export function ServerErrorPage({ retry }: Pick<ErrorInfo, "retry">) {
  return (
    <PageContainer>
      <ErrorPage
        code={500}
        {...errorStrings.serverError}
        actions={
          <>
            <Button icon={<RotateCw />} onPress={retry}>
              {errorStrings.retry}
            </Button>
            <ButtonLink href="/">{errorStrings.homeLink}</ButtonLink>
          </>
        }
      />
    </PageContainer>
  );
}
