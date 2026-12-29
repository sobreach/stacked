import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/stacked/" : "/",
  plugins: [react()],
  test: {
    // Unit tests check behaviour. The verify-app launcher checks motion in Chrome.
    environmentOptions: { happyDOM: { settings: { device: { prefersReducedMotion: "reduce" } } } },
  },
});
