import type { ReactElement } from "react";

type EmptyStateProps = {
  icon: ReactElement;
  title: string;
  subtitle: string;
};

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <span
        aria-hidden="true"
        className="grid size-avatar-large place-items-center rounded-full bg-background-primary text-text-secondary *:size-icon-large"
      >
        {icon}
      </span>
      <p className="mt-16 text-lg font-bold">{title}</p>
      <p className="mt-4 max-w-prose text-text-secondary">{subtitle}</p>
    </div>
  );
}
