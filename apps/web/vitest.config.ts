import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    unstubGlobals: true,
    setupFiles: ["./src/shared/lib/test/setup.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          environment: "node",
        },
        resolve: {
          alias: {
            // The file Next.js itself gives server code for this import
            "server-only": "next/dist/compiled/server-only/empty.js",
          },
        },
      },
    ],
  },
});
