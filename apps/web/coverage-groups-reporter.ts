import { appendFileSync } from "node:fs";
import path from "node:path";

import type { BaseCoverageProvider, Reporter } from "vitest/node";

type CoverageMap = ReturnType<BaseCoverageProvider["createCoverageMap"]>;

const SHARED_FOLDER = path.join(import.meta.dirname, "src/shared/");

const isComponent = (file: string) => file.endsWith(".tsx");
const isShared = (file: string) => file.startsWith(SHARED_FOLDER);

const GROUPS = {
  Components: isComponent,
  "Domain logic": (file: string) => !isComponent(file) && !isShared(file),
  "Shared logic": (file: string) => !isComponent(file) && isShared(file),
  Total: () => true,
};

const getPercent = (
  coverageMap: CoverageMap,
  files: string[],
  metric: "lines" | "branches",
) => {
  let covered = 0;
  let total = 0;
  for (const file of files) {
    const summary = coverageMap.fileCoverageFor(file).toSummary()[metric];
    covered += summary.covered;
    total += summary.total;
  }
  const percent = total === 0 ? 100 : (covered / total) * 100;
  return `${percent.toFixed(1)}% (${covered}/${total})`;
};

// Prints coverage by groups of files. On GitHub the same table
// goes to the page of the run.
export const coverageGroupsReporter: Reporter = {
  onCoverage(coverage) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Vitest passes its CoverageMap typed as unknown
    const coverageMap = coverage as CoverageMap;
    const rows = Object.entries(GROUPS).map(([name, isInGroup]) => {
      const files = coverageMap.files().filter((file) => isInGroup(file));
      return `| ${name} | ${getPercent(coverageMap, files, "lines")} | ${getPercent(coverageMap, files, "branches")} |`;
    });
    const table = [
      "| Test coverage | Lines | Branches |",
      "| --- | --- | --- |",
      ...rows,
    ].join("\n");

    console.log(`\n${table}\n`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
    }
  },
};
