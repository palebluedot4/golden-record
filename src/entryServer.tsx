import { prerender } from "react-dom/static";
import { Root } from "./App.tsx";

/** Renders the page to HTML at build time, for vite.config.ts to write. */
export async function render(): Promise<string> {
  const { prelude } = await prerender(<Root />);
  return new Response(prelude).text();
}
