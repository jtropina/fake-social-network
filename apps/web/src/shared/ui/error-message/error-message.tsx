import type { ReactElement, ReactNode } from "react";
import { cn } from "@/shared/lib/style";

type ErrorMessageProps = {
  icon?: ReactElement;
  className?: string;
  children: ReactNode;
};

/** Announced as soon as it appears (role="alert") */
export function ErrorMessage({ icon, className, children }: ErrorMessageProps) {
  return (
    <p
      role="alert"
      className={cn(
        "flex items-center gap-8 text-sm font-medium text-error",
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="flex shrink-0 *:size-icon-small">
          {icon}
        </span>
      )}
      {children}
    </p>
  );
}
