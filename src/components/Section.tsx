import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import type { SectionId } from "../sections.ts";

/**
 * Hides a section's `.reveal` blocks until it scrolls into view, through a
 * data-seen attribute that React does not render. The prerendered page has
 * none, so it shows whole without JavaScript, and hydration finds no
 * difference. A layout effect sets it before the next paint, so that a section
 * already on screen never blinks out.
 *
 * Any part of the section in view reveals it: a share of its height would never
 * come into view where it is many viewports tall, as at 400% zoom. So does
 * focus inside it, since a jump focuses its target before it lands there, and
 * Tab can reach a block that has not been scrolled to.
 */
function useReveal(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const section = ref.current;
    if (!section) return undefined;
    if (section.getBoundingClientRect().top < window.innerHeight) {
      section.dataset.seen = "true";
      return undefined;
    }

    section.dataset.seen = "false";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      // A little above the bottom edge, so that the fade is not out of sight. In
      // pixels: a share of a very tall viewport is more than the last section
      // can scroll up.
      { rootMargin: "0px 0px -48px 0px" },
    );
    const stop = () => {
      observer.disconnect();
      section.removeEventListener("focusin", reveal);
    };
    const reveal = () => {
      section.dataset.seen = "true";
      stop();
    };
    observer.observe(section);
    section.addEventListener("focusin", reveal);
    return stop;
  }, [ref]);
}

interface SectionProps {
  id: SectionId;
  heading: string;
  children: ReactNode;
  className?: string;
}

/** Renders a section whose `.reveal` blocks fade up once, under its heading. */
export function Section({ id, heading, children, className }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section
      id={id}
      ref={ref}
      className={className ? `section ${className}` : "section"}
      aria-labelledby={`${id}-heading`}
    >
      {/* Not in the tab order: a jump from the nav moves focus here. */}
      <h2 id={`${id}-heading`} className="heading" tabIndex={-1}>
        <span>{heading}</span>
      </h2>
      {children}
    </section>
  );
}
