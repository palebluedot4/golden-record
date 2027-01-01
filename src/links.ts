import type { MouseEvent } from "react";

/** Opens a link in a new tab, without handing that tab this window. */
export const newTab = { target: "_blank", rel: "noopener noreferrer" };

/**
 * Returns a click handler for an in-page link that does `action` in place of
 * following it. A click with a modifier key is left to the browser, which opens
 * the link in a new tab or window, or downloads it.
 */
export function onPlainClick(action: () => void) {
  return (event: MouseEvent): void => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    action();
  };
}
