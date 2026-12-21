"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useCallback } from "react";
import {
  RouterProvider as AriaRouterProvider,
  type RouterConfig,
} from "react-aria-components";

declare module "react-aria-components" {
  interface RouterConfig {
    routerOptions: NonNullable<
      Parameters<ReturnType<typeof useRouter>["push"]>[1]
    >;
  }
}

type RouterProviderProps = { children: ReactNode };

/** React Aria links and tabs navigate with the Next.js router */
export function RouterProvider({ children }: RouterProviderProps) {
  const router = useRouter();
  const navigate = useCallback(
    (href: string, routerOptions: RouterConfig["routerOptions"] | undefined) =>
      router.push(href, routerOptions),
    [router],
  );

  return (
    <AriaRouterProvider navigate={navigate}>{children}</AriaRouterProvider>
  );
}
