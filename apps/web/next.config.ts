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

// How long the browser keeps a visited page and its loading.tsx.
const CLIENT_CACHE_SECONDS = 300;

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  experimental: {
    // The same time for both. By default only loading.tsx is kept:
    // every return to a tab shows the skeleton again.
    staleTimes: { dynamic: CLIENT_CACHE_SECONDS, static: CLIENT_CACHE_SECONDS },
  },
  // Trace from the workspace root, so that workspace packages get into the build.
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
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
