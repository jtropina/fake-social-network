import type { ReactNode } from "react";

type ErrorPageProps = {
  code: number;
  title: string;
  text: string;
  actions?: ReactNode;
};

export function ErrorPage({ code, title, text, actions }: ErrorPageProps) {
  return (
    <div className="text-center">
      <div className="flex flex-wrap items-center gap-x-24 gap-y-12 justify-center">
        <p
          className={
            "text-8xl leading-none font-extrabold tracking-tighter text-accent"
          }
        >
          {code}
        </p>
      </div>
      <h1 className="mt-16 text-heading-primary text-balance">{title}</h1>
      <p className="mx-auto mt-8 max-w-[52ch] text-lg text-text-secondary">
        {text}
      </p>
      {actions && (
        <div className="mt-32 flex flex-wrap gap-12 justify-center">
          {actions}
        </div>
      )}
    </div>
  );
}
