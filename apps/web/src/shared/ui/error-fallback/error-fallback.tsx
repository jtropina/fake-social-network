import { RetryButton } from "@/shared/ui/retry-button";

type ErrorFallbackProps = {
  title: string;
  text: string;
  retryLabel: string;
};

/**
 * Stands in place of a page section whose data didn't load
 * - The section around it needs `tabIndex={-1}`: it gets focus after a successful retry.
 */
export function ErrorFallback({ title, text, retryLabel }: ErrorFallbackProps) {
  return (
    <div className="rounded-card border border-border-light bg-background-secondary p-24">
      <div role="alert">
        <p className="text-lg font-bold">{title}</p>
        <p className="mt-4 max-w-prose text-text-secondary">{text}</p>
      </div>
      <div className="mt-16">
        <RetryButton>{retryLabel}</RetryButton>
      </div>
    </div>
  );
}
