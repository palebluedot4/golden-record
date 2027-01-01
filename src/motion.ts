// The reader's motion preference, for the scripts. The stylesheet has its own
// query for it.

import { type CSSProperties, useSyncExternalStore } from "react";

declare module "react" {
  interface CSSProperties {
    /** A block's place in a reveal's stagger, which styles.css reads. */
    "--i"?: number;
  }
}

let query: MediaQueryList | undefined;

/** Returns the one query, made on first use because the build has no window. */
function reducedMotionQuery(): MediaQueryList {
  query ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return query;
}

/** Returns whether the reader asks for reduced motion. Needs the window. */
export function prefersReducedMotion(): boolean {
  return reducedMotionQuery().matches;
}

/**
 * Calls `onChange` whenever the reader's motion preference changes. Returns the
 * function that stops it.
 */
export function onMotionPreferenceChange(onChange: () => void): () => void {
  const media = reducedMotionQuery();
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

/**
 * Returns whether the page may animate: false in the prerendered page and while
 * it hydrates, so that both renders agree, and then what the reader prefers.
 */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(
    onMotionPreferenceChange,
    () => !prefersReducedMotion(),
    () => false,
  );
}

/** Returns the style that delays a block's reveal by its place in a list. */
export function staggerStyle(index: number): CSSProperties {
  return { "--i": index };
}
