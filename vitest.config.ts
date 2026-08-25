import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // The api client fails fast when this is unset, so give the suite a base URL. Tests that
    // exercise the missing-config path stub process.env themselves.
    env: {
      NEXT_PUBLIC_CLINICAL_API_URL: "http://api.test",
    },
  },
  resolve: {
    alias: {
      "@": path.join(root, "src"),
    },
  },
})
