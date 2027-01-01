// The in-page jumps and the scroll-spy's rules. Everything here reads the
// window, so it runs only in event handlers and effects, never in a render.

import { prefersReducedMotion } from "./motion.ts";
import { type SectionId, sections } from "./sections.ts";

function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/** Returns a computed length such as "12.5px" as a number; 0 for a keyword. */
function toPixels(length: string): number {
  return length.endsWith("px") ? Number(length.slice(0, -2)) : 0;
}

/** Returns the bottom edge of the fixed nav pill, in viewport pixels. */
function navBottom(): number {
  const nav = document.querySelector<HTMLElement>(".nav");
  return nav ? nav.offsetTop + nav.offsetHeight : 0;
}

/**
 * Returns where a jump puts a target's top: just below the nav pill. The
 * stylesheet sets it once, as the root's scroll-padding-top, which also keeps
 * anchor jumps and keyboard focus clear of the pill.
 */
function navSpace(): number {
  return toPixels(getComputedStyle(document.documentElement).scrollPaddingTop);
}

/**
 * Returns the scroll-spy's activation line, in viewport pixels: the current
 * section is the last one whose top is above it.
 *
 * It rests a quarter of the viewport below the nav. Over the last viewport of
 * scrolling it slides down to the bottom of the viewport, which it reaches when
 * the page is fully scrolled. On the page the line still only moves down as the
 * reader does, so it crosses every section's top in order, and the last
 * sections, which can never scroll up to the resting line, still become current
 * without padding the page.
 */
function activationLine(): number {
  const viewport = window.innerHeight;
  const resting = navBottom() + 0.25 * viewport;
  const left =
    document.documentElement.scrollHeight -
    viewport -
    Math.max(0, window.scrollY);
  if (left >= viewport) return resting;
  const progress = 1 - Math.max(0, left) / viewport;
  return resting + (viewport - resting) * progress;
}

/** Returns the section the activation line is in, or null above the first. */
export function currentSection(): SectionId | null {
  const line = activationLine();
  let current: SectionId | null = null;
  for (const { id } of sections) {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

/**
 * Calls `onRest` once the page has stopped scrolling, with where it came to
 * rest, or after 2 seconds with null. Each frame's position goes to `onMove`
 * first. Once `isLive` returns false, it stops watching and calls neither.
 */
function whenScrollSettles(
  isLive: () => boolean,
  onMove: (y: number) => void,
  onRest: (y: number | null) => void,
): void {
  const started = performance.now();
  let last = window.scrollY;
  let stillFrames = 0;
  const tick = () => {
    if (!isLive()) return;
    const y = window.scrollY;
    onMove(y);
    // The move can have ended the jump.
    if (!isLive()) return;
    stillFrames = Math.abs(y - last) < 0.5 ? stillFrames + 1 : 0;
    last = y;
    if (stillFrames >= 6) {
      onRest(y);
    } else if (performance.now() - started > 2000) {
      onRest(null);
    } else {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

/**
 * Returns an element's top as it will be once its reveal has finished: without
 * the `translate` that the reveal still applies to it or to an ancestor.
 */
function restingTop(element: HTMLElement): number {
  let shift = 0;
  let ancestor: HTMLElement | null = element;
  while (ancestor) {
    const [, y = ""] = getComputedStyle(ancestor).translate.split(" ");
    shift += toPixels(y);
    ancestor = ancestor.parentElement;
  }
  return element.getBoundingClientRect().top - shift;
}

// Each jump takes a number. A newer jump, or a reader who takes over the
// scroll, moves the count on, which cancels whatever the jump still had to do
// once it settled: its correction, the resting place of its hold, its pulse.
let jump = 0;

/** Ends the running jump, if any, without moving the page. */
function cancelJump(): void {
  jump += 1;
}

/**
 * How far, in pixels, the page may stray from a jump's path before the move
 * counts as the reader's: more than rounding, less than a scroll.
 */
const slack = 4;

/**
 * Scrolls an element to just below the nav pill, then calls `onLanded`, unless
 * a newer jump or the reader has taken over by the time the page settles.
 *
 * Not every takeover sends an event to watch for: a drag on an overlay
 * scrollbar sends none in some browsers, and is inside the root's client box in
 * all of them. But a jump only ever moves the page from where it was toward
 * where it aims, and comes to rest there. A move off that path, or a rest short
 * of its end, is therefore the reader's, and ends the jump.
 */
function scrollToElement(element: HTMLElement, onLanded: () => void): void {
  cancelJump();
  const token = jump;
  const root = document.documentElement;
  const from = window.scrollY;
  const furthest = root.scrollHeight - root.clientHeight;
  const to = Math.max(
    0,
    Math.min(furthest, restingTop(element) + from - navSpace()),
  );
  const low = Math.min(from, to) - slack;
  const high = Math.max(from, to) + slack;
  window.scrollTo({ top: to, behavior: scrollBehavior() });
  whenScrollSettles(
    () => token === jump,
    (y) => {
      if (y < low || y > high) releaseLock();
    },
    (rest) => {
      if (rest !== null && Math.abs(rest - to) > slack) {
        releaseLock();
        return;
      }
      // A reveal that still runs can leave the target a few pixels off.
      const off = element.getBoundingClientRect().top - navSpace();
      if (Math.abs(off) > 2) window.scrollBy({ top: off, behavior: "auto" });
      onLanded();
    },
  );
}

// The nav item just clicked is held as the current one while the smooth scroll
// to it runs, so that the pill does not flicker through the sections in
// between, and then until the reader scrolls on. Near the bottom a jump can
// stop short of its target, where the line alone would name the section below
// it.
let lock: SectionId | null = null;
/** Where the jump to `lock` came to rest; null while it is running. */
let lockY: number | null = null;
const lockListeners = new Set<() => void>();

function notifyLockListeners(): void {
  for (const listener of lockListeners) listener();
}

/**
 * Calls `listener` whenever the section held by the nav changes. Returns the
 * function that stops it.
 */
export function onLockChange(listener: () => void): () => void {
  lockListeners.add(listener);
  return () => {
    lockListeners.delete(listener);
  };
}

/**
 * Returns the section that the nav holds as current, or null. Lets go of it
 * first if the page has moved away from where the jump landed.
 */
export function lockedSection(): SectionId | null {
  if (lock && lockY !== null && Math.abs(window.scrollY - lockY) > 2)
    releaseLock();
  return lock;
}

/** Ends a jump: its hold on the nav, and what it still had to do on landing. */
function releaseLock(): void {
  cancelJump();
  if (!lock) return;
  lock = null;
  lockY = null;
  notifyLockListeners();
}

/** The values of `KeyboardEvent.key` that scroll the page. */
const scrollKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

/**
 * Returns whether a press is on the page's own scrollbar. One that takes up
 * room is outside the root's client box, and its target is the root.
 */
function isOnScrollbar(event: PointerEvent): boolean {
  const root = document.documentElement;
  return (
    event.target === root ||
    event.clientX >= root.clientWidth ||
    event.clientY >= root.clientHeight
  );
}

/**
 * Ends a jump the moment the reader takes over the scroll, even where that
 * moves nothing, as a wheel at the very bottom: on a wheel, a touch, a key that
 * scrolls or a press on the scrollbar. Returns the function that stops
 * watching. A takeover without such an event is found by the jump itself, from
 * where the page goes.
 */
export function watchForTakeover(): () => void {
  const onKey = (event: KeyboardEvent) => {
    if (scrollKeys.has(event.key)) releaseLock();
  };
  const onPointer = (event: PointerEvent) => {
    if (isOnScrollbar(event)) releaseLock();
  };
  window.addEventListener("wheel", releaseLock, { passive: true });
  window.addEventListener("touchmove", releaseLock, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointerdown", onPointer, { passive: true });
  return () => {
    window.removeEventListener("wheel", releaseLock);
    window.removeEventListener("touchmove", releaseLock);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointerdown", onPointer);
  };
}

/** Scrolls to a section and moves focus to its heading. */
export function goToSection(id: SectionId): void {
  const target = document.getElementById(id);
  if (!target) return;
  lock = id;
  lockY = null;
  notifyLockListeners();
  scrollToElement(target, () => {
    lockY = window.scrollY;
    notifyLockListeners();
  });
  target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
}

/** Scrolls to the top and moves focus to the name. */
export function goToTop(): void {
  releaseLock();
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

/** Scrolls to the evidence behind a highlight, then makes it glow once. */
export function goToEvidence(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  releaseLock();
  target.focus({ preventScroll: true });
  scrollToElement(target, () => {
    if (prefersReducedMotion()) return;
    target.classList.remove("pulse");
    // Without a layout in between, an animation that already runs would go on
    // instead of starting again.
    target.getBoundingClientRect();
    target.classList.add("pulse");
    window.setTimeout(() => {
      target.classList.remove("pulse");
    }, 1300);
  });
}

/** Scrolls a horizontally scrolling list, never the page, to center an item. */
export function centerInList(list: HTMLElement, item: HTMLElement): void {
  if (list.scrollWidth <= list.clientWidth) return;
  // Not offsetLeft: its offsetParent is the fixed nav around the list.
  const listBox = list.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();
  const start = itemBox.left - listBox.left - list.clientLeft + list.scrollLeft;
  const left = start - (list.clientWidth - itemBox.width) / 2;
  list.scrollTo({ left, behavior: scrollBehavior() });
}
