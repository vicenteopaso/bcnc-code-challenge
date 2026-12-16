import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Layer contract from sdd.yaml (standards.architecture.layers):
 *   ui     app/components  may import domain; not infra, hooks or providers
 *   state  app/hooks, app/providers  may import domain and infra; not UI (ADR-0010)
 *   domain lib             pure: no React, Next, UI or infra
 *   infra  lib/infra       may import domain; not UI
 * Patterns cover both the "@/" alias and relative paths.
 */
const restrict = (message, ...groups) => ({
  "no-restricted-imports": ["error", { patterns: groups.map((group) => ({ group, message })) }],
});

const UI = ["@/app/*", "**/app/components/*", "**/app/components"];
const STATE = [
  "@/app/hooks",
  "@/app/hooks/*",
  "@/app/providers",
  "@/app/providers/*",
  "**/app/hooks",
  "**/app/hooks/*",
  "**/app/providers",
  "**/app/providers/*",
  "../hooks/*",
  "../providers/*",
];
const UI_ONLY = [
  "@/app/components",
  "@/app/components/*",
  "**/app/components",
  "**/app/components/*",
  "../components/*",
];
const INFRA = ["@/lib/infra", "@/lib/infra/*", "**/lib/infra", "**/lib/infra/*"];
// Relative imports from inside lib/ (siblings and parents) that reach the infra folder.
const INFRA_FROM_LIB = [...INFRA, "./infra", "./infra/*", "../infra", "../infra/*"];
// Links go through NavLink so every navigation feeds the header indicator (SPEC-0006).
const NEXT_LINK = ["next/link"];
const NEXT_LINK_MESSAGE =
  "Use NavLink (app/components/NavLink) instead of next/link so navigation shows the loading indicator (SPEC-0006).";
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
    ignores: ["app/components/NavLink.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [...INFRA, ...STATE],
              message:
                "The UI layer must not import the infra, hooks or providers layers (sdd.yaml layers).",
            },
            { group: NEXT_LINK, message: NEXT_LINK_MESSAGE },
          ],
        },
      ],
    },
  },
  {
    // NavLink is the one component that wraps next/link; it still must not reach infra or state.
    files: ["app/components/NavLink.tsx"],
    rules: restrict(
      "The UI layer must not import the infra, hooks or providers layers (sdd.yaml layers).",
      INFRA,
      STATE,
    ),
  },
  {
    // Route containers: free to compose layers, but links still go through NavLink.
    files: ["app/**/*.{ts,tsx}"],
    ignores: ["app/components/**", "app/hooks/**", "app/providers/**"],
    rules: restrict(NEXT_LINK_MESSAGE, NEXT_LINK),
  },
  {
    // State layer (hooks and providers): domain and infra only, never UI.
    files: ["app/hooks/**/*.{ts,tsx}", "app/providers/**/*.{ts,tsx}"],
    rules: restrict("The state layer must not import UI components (sdd.yaml layers).", UI_ONLY),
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
    // Node CLI tooling and the e2e fixture server print to stdout by design.
    files: ["scripts/**/*.mjs", "e2e/fixtures/**/*.mjs"],
    rules: { "no-console": "off" },
  },
]);
