import path from "node:path";

import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin({
  // The default path is i18n/request.ts. The app keeps it in a shared segment.
  requestConfig: "./src/shared/i18n/request.ts",
  experimental: {
    // Generates en.d.json.ts on dev, build and typegen: message arguments get
    // their types from it.
    createMessagesDeclaration: "./src/shared/i18n/messages/en.json",
  },
});

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  // Trace from the workspace root, so that workspace packages get into the build.
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  cacheComponents: true,
  partialPrefetching: true,
  // Next.js matches only whole path segments, so post-[id] can't be a route folder
  rewrites: () =>
    Promise.resolve([
      { source: "/post-:id(\\d+)", destination: "/posts/:id" },
      {
        source: "/post-:id(\\d+)-comments",
        destination: "/posts/:id/comments",
      },
    ]),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
