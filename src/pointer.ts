// How the cards answer the pointer.

import { type MouseEvent as ReactMouseEvent, useEffect } from "react";

/** Returns the lit cards around an element, innermost first. */
function litCards(element: Element | null): HTMLElement[] {
  const cards: HTMLElement[] = [];
  let card = element?.closest<HTMLElement>(".lit");
  while (card) {
    cards.push(card);
    card = card.parentElement?.closest<HTMLElement>(".lit");
  }
  return cards;
}

/**
 * Makes each lit card's rim light follow the pointer. Returns the function that
 * stops it and puts every light out.
 */
function followPointer(): () => void {
  let frame = 0;
  /** The pointer's last place in the viewport; null when it is outside. */
  let pointer: { x: number; y: number } | null = null;
  /** What the pointer last moved over; null once the page has scrolled. */
  let over: Element | null = null;

  const update = () => {
    frame = 0;
    if (!pointer) return;
    const { x, y } = pointer;
    for (const card of litCards(over ?? document.elementFromPoint(x, y))) {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - box.left}px`);
      card.style.setProperty("--my", `${y - box.top}px`);
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const onMove = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    over = event.target instanceof Element ? event.target : null;
    schedule();
  };
  const onOut = (event: PointerEvent) => {
    // Only a pointer that leaves the window goes to no other element.
    if (!event.relatedTarget) pointer = null;
  };
  const onScroll = () => {
    if (!pointer) return;
    over = null;
    schedule();
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerout", onOut);
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    for (const card of document.querySelectorAll<HTMLElement>(".lit")) {
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    }
  };
}

/**
 * Lights the rim of the card under the pointer, near the pointer, while the
 * main pointer can hover: a mouse can come or go while the page is open.
 *
 * Every lit card under the pointer tracks it, the outer ones included, so that
 * an outer card's light is in the right place when the pointer leaves a card
 * nested in it. The stylesheet shows only the innermost one. The light also
 * follows when the page scrolls under a still pointer.
 */
export function usePointerLight(): void {
  useEffect(() => {
    const hover = window.matchMedia("(hover: hover)");
    let stop: (() => void) | null = null;
    const sync = () => {
      if (hover.matches) {
        stop ??= followPointer();
      } else {
        stop?.();
        stop = null;
      }
    };
    sync();
    hover.addEventListener("change", sync);
    return () => {
      hover.removeEventListener("change", sync);
      stop?.();
    };
  }, []);
}

/**
 * Passes a click anywhere in an area on to the area's one control, which stays
 * the only tab stop for the keyboard. A click that ends a text selection does
 * nothing, so that the text can still be copied.
 */
export function forwardClick(
  event: ReactMouseEvent,
  control: HTMLElement | null,
): void {
  // The control's own click bubbles up to the area too.
  if (event.target instanceof Node && control?.contains(event.target)) return;
  if (window.getSelection()?.toString()) return;
  control?.click();
}
