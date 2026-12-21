import { cn } from "@/shared/lib/style";

export type SpinnerProps = {
  className?: string;
};

export function Spinner({ className }: SpinnerProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-icon-small shrink-0 rounded-full border-2 border-e-transparent motion-safe:animate-spin",
        className,
      )}
    />
  );
}
