import { useEffect, useRef, useState } from "react";
import { resume } from "../content/resume.ts";
import {
  centerInList,
  currentSection,
  goToSection,
  goToTop,
  lockedSection,
  onLockChange,
  watchForTakeover,
} from "../scroll.ts";
import { type SectionId, sections, topId } from "../sections.ts";

/**
 * Returns the section that a nav jump holds, or else the one under the
 * activation line, read from the layout on each frame in which the page
 * scrolls. It is null in the prerendered page, and above the highlights.
 */
function useScrollSpy(): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(lockedSection() ?? currentSection());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    const unsubscribe = onLockChange(schedule);
    const unwatch = watchForTakeover();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      unwatch();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return active;
}

/**
 * Renders the section links as a pill fixed at the top, which shows once the
 * highlights reach the activation line, or when the keyboard reaches it.
 */
export function SectionNav() {
  const active = useScrollSpy();
  const list = useRef<HTMLUListElement>(null);

  // On a narrow screen the pill scrolls sideways, and can hide the current
  // item.
  useEffect(() => {
    const link = list.current?.querySelector("[aria-current]");
    if (list.current && link?.parentElement)
      centerInList(list.current, link.parentElement);
  }, [active]);

  return (
    <nav
      className="nav"
      aria-label={resume.nav.label}
      data-shown={active !== null}
    >
      <ul ref={list}>
        <li className="nav-home-item">
          <a
            className="nav-home"
            href={`#${topId}`}
            onClick={(event) => {
              event.preventDefault();
              goToTop();
            }}
          >
            {resume.name}
          </a>
        </li>
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                goToSection(section.id);
              }}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
