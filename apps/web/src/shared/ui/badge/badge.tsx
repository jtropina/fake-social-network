import type { ReactElement, ReactNode } from "react";
import { cn } from "@/shared/lib/style";

export function Badge({
  tone = "accent",
  icon,
  className,
  children,
}: {
  tone?: "accent" | "error";
  icon?: ReactElement;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-8 rounded-full py-4 text-xs font-bold",
        icon ? `ps-8 ${children ? "pe-12" : "pe-8"}` : "px-12",
        tone === "error"
          ? "bg-error/10 text-error"
          : "bg-accent/10 text-accent",
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="flex shrink-0 *:size-icon-small">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
