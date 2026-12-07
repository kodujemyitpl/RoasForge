import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@roasforge/core/browser": resolve(
        __dirname,
        "../../packages/core/src/browser.ts",
      ),
      "@roasforge/core": resolve(__dirname, "../../packages/core/src/browser.ts"),
    },
  },
  server: { host: true, port: 4173 },
  preview: { host: true, port: 4173 },
});
