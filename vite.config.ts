import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const serverDirectory = ".cache/server";

/**
 * Writes the rendered page into the built index.html, so that crawlers, and
 * readers without JavaScript, get the whole of it.
 */
async function prerender(): Promise<void> {
  const page = "dist/index.html";
  const placeholder = "<!--app-html-->";
  const html = await readFile(page, "utf8");
  if (!html.includes(placeholder))
    throw new Error(`${page} has no ${placeholder}`);

  const bundle = pathToFileURL(resolve(serverDirectory, "entryServer.js"));
  const { render }: { render: () => Promise<string> } = await import(
    bundle.href
  );
  const rendered = await render();
  // A function, because a string would have its `$&` and the like replaced.
  await writeFile(
    page,
    html.replace(placeholder, () => rendered),
  );
}

export default defineConfig({
  plugins: [react()],
  // Not in node_modules, which the agent sandbox cannot write to.
  cacheDir: ".cache/vite",
  environments: {
    ssr: {
      build: {
        outDir: serverDirectory,
        rolldownOptions: { input: "src/entryServer.tsx" },
      },
    },
  },
  builder: {
    async buildApp(builder) {
      for (const environment of Object.values(builder.environments))
        await builder.build(environment);
      await prerender();
    },
  },
  test: {
    fsModuleCachePath: ".cache/vitest",
    include: ["src/**/*.test.{ts,tsx}"],
    // A leftover .only would otherwise skip the other tests and still pass.
    allowOnly: false,
  },
});
