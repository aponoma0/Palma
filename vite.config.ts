import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/Palma/" : "/",
  plugins: [react(), tailwindcss()],
  worker: { format: "es" },
  test: {
    execArgv: ["--no-experimental-webstorage"],
    environment: "jsdom",
    setupFiles: "./src/tests/setup.ts",
    restoreMocks: true,
  },
});
