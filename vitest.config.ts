import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      // Under target warns, never fails.
      reporter: ["text", "html", [fileURLToPath(new URL("./coverage-warn.cjs", import.meta.url)), { min: { lines: 90, branches: 80, functions: 90, statements: 90 } }]],
      include: ["scripts/**/*.ts"],
    },
  },
});
