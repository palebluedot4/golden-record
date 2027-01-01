import { createRoot, hydrateRoot } from "react-dom/client";
import { Root } from "./App.tsx";
import "./styles.css";

const container = document.getElementById("root");
if (container === null) throw new Error("index.html has no #root");

// The build prerenders the page into #root. The development server does not, so
// there is nothing to hydrate there.
if (import.meta.env.DEV) {
  createRoot(container).render(<Root />);
} else {
  hydrateRoot(container, <Root />);
}
