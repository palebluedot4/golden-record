import { defineConfig, devices } from "@playwright/test";

// Claude Code's sandbox on macOS stops Chromium from starting a second process,
// and its own sandbox from starting inside. Anywhere else both stay as they are.
const sandboxArgs = process.env["SANDBOX_RUNTIME"]
  ? ["--single-process", "--no-sandbox"]
  : [];

// No web server: the spec answers requests to this made-up origin from dist/,
// so the tests run offline.
export default defineConfig({
  testDir: "e2e",
  outputDir: ".cache/playwright",
  // A leftover .only would otherwise skip the other tests and still pass.
  forbidOnly: true,
  reporter: process.env["CI"] ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://site.test",
    launchOptions: { args: sandboxArgs },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
