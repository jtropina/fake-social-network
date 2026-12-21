import { configDefaults, defineConfig } from "vitest/config";

import { coverageGroupsReporter } from "./coverage-groups-reporter";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    unstubGlobals: true,
    setupFiles: ["./src/shared/lib/test/setup.ts"],
    reporters: [...configDefaults.reporters, coverageGroupsReporter],
    coverage: {
      // Files without tests count too
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["text"],
      thresholds: {
        lines: 80,
        branches: 80,
        // Domain logic
        "src/{_pages,widgets,features,entities}/**/{model,lib}/**": {
          branches: 100,
        },
        // Parsing of external responses
        "src/shared/api/**": { branches: 100 },
      },
    },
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
