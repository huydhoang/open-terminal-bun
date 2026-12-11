import { fileURLToPath } from "node:url";
import { defineConfig } from "nitro";

export default defineConfig({
  serverDir: "./server",
  preset: process.env.NITRO_PRESET ?? "bun",
  compatibilityDate: "2026-12-11",
  // Local SQLite is a Bun built-in; keep it external so the bundler never
  // tries to trace a Node-only module graph for it.
  builtinModules: ["bun:sqlite"],
  alias: {
    "@server": fileURLToPath(new URL("./server", import.meta.url)),
  },
  routeRules: {
    "/api/**": {
      headers: { "cache-control": "no-store" },
    },
  },
});
