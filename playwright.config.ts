import { defineConfig, devices } from "@playwright/test";

// No web server: the spec answers requests to this made-up origin from dist/,
// so the tests run offline.
export default defineConfig({
  testDir: "e2e",
  outputDir: ".cache/playwright",
  // A leftover .only would otherwise skip the other tests and still pass.
  forbidOnly: true,
  reporter: process.env["CI"] ? [["github"], ["list"]] : "list",
  use: { baseURL: "http://site.test" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
