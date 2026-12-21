import type { ReactNode } from "react";
import { cn } from "@/shared/lib/style";

type PageContainerProps = {
  width?: "narrow" | "wide";
  children: ReactNode;
};

export function PageContainer({
  width = "narrow",
  children,
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full px-page-inline pt-page-block-start pb-page-block-end",
        width === "wide" ? "max-w-page-wide" : "max-w-page-narrow",
      )}
    >
      {children}
    </main>
  );
}
