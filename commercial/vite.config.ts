import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: "commercial",
  appType: "mpa",
  publicDir: false,
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: [resolve("commercial/index.html"), resolve("commercial/privacy/index.html")],
    },
  },
});
