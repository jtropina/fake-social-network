import type { ReactNode } from "react";
import { cn } from "@/shared/lib/style";

export function PageContainer({
  width = "narrow",
  children,
}: {
  width?: "narrow" | "wide";
  children: ReactNode;
}) {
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
