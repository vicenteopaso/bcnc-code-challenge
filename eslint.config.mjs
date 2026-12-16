import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Layer contract from sdd.yaml (standards.architecture.layers):
 *   ui     app/components  may import domain; not infra
 *   domain lib             pure: no React, Next, UI or infra
 *   infra  lib/infra       may import domain; not UI
 * Patterns cover both the "@/" alias and relative paths.
 */
const restrict = (message, ...groups) => ({
  "no-restricted-imports": ["error", { patterns: groups.map((group) => ({ group, message })) }],
});

const UI = ["@/app/*", "**/app/components/*", "**/app/components"];
const INFRA = ["@/lib/infra", "@/lib/infra/*", "**/lib/infra", "**/lib/infra/*"];
// Relative imports from inside lib/ (siblings and parents) that reach the infra folder.
const INFRA_FROM_LIB = [...INFRA, "./infra", "./infra/*", "../infra", "../infra/*"];
const FRAMEWORK = ["react", "react-dom", "react/*", "react-dom/*", "next", "next/*"];

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    ".next/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // ADR-0006: only lib/error-logging.ts may write to the console.
      "no-console": "error",
      // ADR-0009: only SafeHtml may render raw HTML, with an inline exception.
      "react/no-danger": "error",
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    // UI layer: no I/O adapters.
    files: ["app/components/**/*.{ts,tsx}"],
    rules: restrict("The UI layer must not import the infra layer (sdd.yaml layers).", INFRA),
  },
  {
    // Domain layer: pure, no framework, UI or infra.
    files: ["lib/**/*.{ts,tsx}"],
    ignores: ["lib/infra/**"],
    rules: restrict(
      "The domain layer must stay pure: no React, Next, UI or infra imports.",
      FRAMEWORK,
      UI,
      INFRA_FROM_LIB,
    ),
  },
  {
    // Infra layer: may import domain only.
    files: ["lib/infra/**/*.{ts,tsx}"],
    rules: restrict("The infra layer must not import React, Next or UI code.", FRAMEWORK, UI),
  },
  {
    files: ["lib/error-logging.ts"],
    rules: { "no-console": "off" },
  },
  {
    // Node CLI tooling prints to stdout by design.
    files: ["scripts/**/*.mjs"],
    rules: { "no-console": "off" },
  },
]);
