import type { ReactElement, ReactNode } from "react";
import { cn } from "@/shared/lib/style";

type BadgeProps = {
  tone?: "accent" | "error" | "neutral";
  icon?: ReactElement;
  className?: string;
  children?: ReactNode;
};

const TONE_CLASS_NAMES: Record<NonNullable<BadgeProps["tone"]>, string> = {
  accent: "bg-accent/10 text-accent",
  error: "bg-error/10 text-error",
  neutral: "bg-text-secondary/10 text-text-secondary",
};

export function Badge({
  tone = "accent",
  icon,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-8 rounded-full py-4 text-xs font-bold",
        icon ? `ps-8 ${children ? "pe-12" : "pe-8"}` : "px-12",
        TONE_CLASS_NAMES[tone],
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
