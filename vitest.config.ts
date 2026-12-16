import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["app/**/*.test.{ts,tsx}", "lib/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["app/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
      // layout.tsx renders <html>, which jsdom cannot host; the e2e suite covers it.
      exclude: ["**/*.test.{ts,tsx}", "app/layout.tsx"],
      thresholds: {
        // ADR-0008. Do not lower without an ADR (CONSTITUTION-14).
        lines: 80,
        statements: 80,
        branches: 75,
        functions: 80,
      },
    },
  },
});
