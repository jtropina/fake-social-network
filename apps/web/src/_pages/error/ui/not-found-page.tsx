import { ButtonLink } from "@/shared/ui/button";
import { ErrorPage } from "@/shared/ui/error-page";
import { PageContainer } from "@/shared/ui/page-container";
import { errorStrings } from "./strings";

export function NotFoundPage() {
  return (
    <PageContainer>
      <ErrorPage
        code={404}
        {...errorStrings.notFound}
        actions={<ButtonLink href="/">{errorStrings.homeLink}</ButtonLink>}
      />
    </PageContainer>
  );
}
