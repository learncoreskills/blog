import js from "@eslint/js";
import tseslint from "typescript-eslint";

// Mirrors subject-math/eslint.config.js (029-independent-deployment) — this repo's own
// publish-time script/tests have no compile-time dependency on the framework's i18n layer either.
export default tseslint.config(js.configs.recommended, ...tseslint.configs.recommended, {
  ignores: ["**/dist/**", "**/node_modules/**"],
});
