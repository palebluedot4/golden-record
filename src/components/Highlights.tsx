import { useEffect, useRef, useState } from "react";
import { resume } from "../content/resume.ts";
import { glyphs } from "../icons.tsx";
import { onPlainClick } from "../links.ts";
import { staggerStyle, useMotionAllowed } from "../motion.ts";
import { goToEvidence } from "../scroll.ts";

const { highlights } = resume;

/** How long a count takes, in milliseconds. */
const countDuration = 1500;
/** How long a count on load waits for the row to rise in, in milliseconds. */
const loadCountDelay = 650;

/** The ids of every case study and group, which a highlight may point at. */
const evidenceIds = new Set<string>([
  ...resume.selectedWork.items.map((study) => study.id),
  ...resume.experience.roles.flatMap((role) =>
    role.groups.map((group) => group.id),
  ),
]);

/**
 * Returns the id that a highlight's link points at. Throws if no case study or
 * group has it, which fails the build, so that no highlight leads nowhere.
 */
function evidenceId(href: string): string {
  const id = href.slice(1);
  if (!href.startsWith("#") || !evidenceIds.has(id))
    throw new Error(`No case study or group has the highlight's ${href}`);
  return id;
}

interface CountUpProps {
  text: string;
  /** Counts again each time this grows. At 0 it shows the text as written. */
  cycle: number;
  /** The wait before a count, in milliseconds. */
  delay: number;
  /** Shows zero, ready for the next count, while the row is out of view. */
  isHeld: boolean;
}

/**
 * Renders a text whose first number counts up from zero. Screen readers always
 * get the text as written.
 */
function CountUp({ text, cycle, delay, isHeld }: CountUpProps) {
  const match = /\d[\d,]*/.exec(text);
  const digits = match?.[0] ?? "";
  const target = Number(digits.replaceAll(",", ""));
  // The latest frame, and its cycle. A null value is a finished count.
  const [frame, setFrame] = useState<{ cycle: number; value: number | null }>({
    cycle: 0,
    value: null,
  });

  useEffect(() => {
    if (cycle === 0 || !digits) return undefined;
    let request = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / countDuration);
      const eased = 1 - (1 - progress) ** 3;
      const isDone = progress === 1;
      setFrame({ cycle, value: isDone ? null : Math.round(target * eased) });
      if (!isDone) request = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      request = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(request);
    };
  }, [cycle, delay, digits, target]);

  if (!match) return text;

  // A cycle whose count has not started yet waits at zero.
  const value = isHeld || frame.cycle !== cycle ? 0 : frame.value;
  let shown = digits;
  if (value !== null) {
    shown = digits.includes(",")
      ? value.toLocaleString("en-US")
      : String(value);
  }

  return (
    <span className="count">
      <span className="visually-hidden">{text}</span>
      <span className="count-stack" aria-hidden="true">
        {/* Invisible: it holds the width while the figure counts. */}
        <span className="count-ghost">{text}</span>
        <span className="count-live">
          {text.slice(0, match.index)}
          {shown}
          {text.slice(match.index + digits.length)}
        </span>
      </span>
    </span>
  );
}

/** Renders the row of figures, each a link to its evidence further down. */
export function Highlights() {
  const list = useRef<HTMLUListElement>(null);
  const isMotionAllowed = useMotionAllowed();
  const [count, setCount] = useState({ cycle: 0, delay: 0 });
  const [isAway, setIsAway] = useState(false);

  // Counts once any of the row shows, on load or when it first scrolls in, with
  // the figures as written until then. It counts again each time the row comes
  // back from out of view, and only there waits at zero.
  useEffect(() => {
    if (!list.current || !isMotionAllowed) return undefined;
    let isArmed = true;
    let isLoading = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // A row that only touches the viewport's edge intersects at ratio 0.
          const isShown = entry.isIntersecting && entry.intersectionRatio > 0;
          if (isShown && isArmed) {
            isArmed = false;
            setIsAway(false);
            // Read now: the updater runs later, once isLoading has changed.
            const delay = isLoading ? loadCountDelay : 0;
            setCount((previous) => ({ cycle: previous.cycle + 1, delay }));
          } else if (!isShown && !isArmed) {
            isArmed = true;
            setIsAway(true);
          }
          isLoading = false;
        }
      },
      // Not 0, at which a row that first only touches the edge and then comes
      // into view is reported once, for the touch.
      { threshold: 0.01 },
    );
    observer.observe(list.current);
    return () => {
      observer.disconnect();
    };
  }, [isMotionAllowed]);

  // Not a Section: the row rises in with the hero rather than on scroll, under
  // a small label.
  return (
    <section
      id="highlights"
      className="highlights"
      aria-labelledby="highlights-heading"
    >
      <h2 id="highlights-heading" className="highlights-heading" tabIndex={-1}>
        {highlights.heading}
      </h2>
      <ul className="stats" ref={list}>
        {highlights.items.map((item, index) => {
          const target = evidenceId(item.href);
          return (
            <li key={item.figure} style={staggerStyle(index)}>
              <a
                className="card lit stat"
                href={item.href}
                onClick={onPlainClick(() => {
                  goToEvidence(target);
                })}
              >
                <span className="stat-figure">
                  <CountUp
                    text={item.figure}
                    cycle={count.cycle}
                    delay={count.delay}
                    isHeld={isMotionAllowed && isAway}
                  />
                </span>
                <span className="stat-label">{item.label}</span>
                <span className="stat-more" aria-hidden="true">
                  {glyphs.cornerArrow}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
