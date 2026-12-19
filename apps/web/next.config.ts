import path from "node:path";

import type { NextConfig } from "next";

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

export default nextConfig;
