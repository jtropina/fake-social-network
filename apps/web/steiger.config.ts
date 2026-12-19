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
  {
    // The home and post pages import these slices later.
    // Remove a slice from the list when two slices import it.
    files: [
      "./src/entities/post/**",
      "./src/entities/comment/**",
      "./src/widgets/post-feed/**",
      "./src/widgets/comment-list/**",
    ],
    rules: { "fsd/insignificant-slice": "off" },
  },
  {
    // The header mounts the language selector later.
    files: ["./src/features/locale-select/**"],
    rules: { "fsd/insignificant-slice": "off" },
  },
]);
