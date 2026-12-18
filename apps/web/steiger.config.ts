import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // Next.js reserves app/ and pages/, so the FSD layers are _app and _pages.
      "fsd/typo-in-layer-name": "off",
      // Slices of one layer must not import each other, not even through @x.
      "fsd/no-cross-imports": "error",
    },
  },
]);
