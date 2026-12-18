import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/web2/**/*.test.ts"],
    fileParallelism: false,
  },
});
