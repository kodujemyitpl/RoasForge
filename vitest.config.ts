import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "packages/**/src/**/*.test.ts",
      "packages/**/tests/**/*.test.ts",
    ],
    environment: "node",
    coverage: {
      provider: "v8",
      reportsDirectory: "./coverage",
      reporter: ["text", "html", "json-summary"],
      include: ["packages/core/src/**/*.ts"],
      exclude: [
        "packages/core/src/**/*.test.ts",
        "packages/core/src/browser.ts",
        "packages/core/src/index.ts",
        "packages/core/src/schema/adapter.ts",
        "packages/core/src/schema/store.ts",
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 80,
      },
    },
  },
});
