import Link from "next/link";
import type { ReactNode } from "react";

type HeaderProps = {
  siteNameAccent?: string;
  siteName: string;
  children?: ReactNode;
};

export function Header({ siteNameAccent, siteName, children }: HeaderProps) {
  return (
    <header className="border-b border-border-light bg-background-secondary">
      <div className="mx-auto flex min-h-header max-w-page-wide flex-wrap items-center gap-x-16 gap-y-12 px-page-inline py-8">
        <Link
          href="/"
          className="me-auto rounded-link-focus text-lg font-extrabold tracking-tight whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-accent max-sm:text-base"
        >
          {siteNameAccent && (
            <>
              <span className="text-accent">{siteNameAccent}</span>{" "}
            </>
          )}
          {siteName}
        </Link>
        {/* Wraps under the site name first, then its own blocks wrap */}
        <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-x-16 gap-y-12">
          {children}
        </div>
      </div>
    </header>
  );
}
