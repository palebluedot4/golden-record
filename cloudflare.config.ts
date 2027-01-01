import { defineConfig } from "cf/config";

/**
 * An assets-only Worker, deployed by `cf deploy ./dist`. Requests for static
 * files are free only while Workers Caching is off, so never turn `cache` on.
 */
export default defineConfig({
  worker: {
    name: "golden-record",
    compatibilityDate: "2027-01-01",
    // Not palebluedot4.dev or www: a redirect rule in Cloudflare answers for them.
    domains: ["resume.palebluedot4.dev"],
    // No public address besides the domain.
    workersDev: false,
    previewUrls: false,
    // No script runs, so there is nothing to log.
    observability: { enabled: false },
    assets: { notFoundHandling: "404-page" },
  },
});
