import { StrictMode, useState } from "react";

/** A placeholder that proves the toolchain works; the first page replaces it. */
function App() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <main>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "Hide" : "Show"} the details
      </button>
      {isOpen && <p>It works.</p>}
    </main>
  );
}

/**
 * Renders the page for both entries, entryServer.tsx at build time and main.tsx
 * in the browser, so that the tree to hydrate cannot differ from the HTML.
 */
export function Root() {
  return (
    <StrictMode>
      <App />
    </StrictMode>
  );
}
