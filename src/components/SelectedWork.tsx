import { type RefObject, useEffect, useRef } from "react";
import { type CaseStudy, resume } from "../content/resume.ts";
import { glyphs } from "../icons.tsx";
import { staggerStyle } from "../motion.ts";
import { forwardClick } from "../pointer.ts";
import { withCode } from "../text.tsx";
import { Card, Chips, FactDetail } from "./primitives.tsx";
import { Section } from "./Section.tsx";

const { selectedWork } = resume;

/**
 * The most characters an excerpt may have as a figure. A longer one is a
 * phrase, and is set a size smaller so that it fits the card's side column.
 */
const maxFigureLength = 24;

/**
 * Returns what a case card shows of its study: the first problem, and the
 * result line that holds the study's excerpt. Throws if no line does, which
 * fails the build, so that the card never shows words that the study does not.
 */
function cardFacts(study: CaseStudy) {
  const problem = study.facts.find((fact) => fact.kind === "problem");
  for (const fact of study.facts) {
    if (fact.kind !== "result") continue;
    const lines = typeof fact.detail === "string" ? [fact.detail] : fact.detail;
    const line = lines.find((candidate) => candidate.includes(study.excerpt));
    if (line) return { problem, result: fact, line };
  }
  throw new Error(`No result of "${study.id}" holds: ${study.excerpt}`);
}

/**
 * Opens a dialog as a modal and holds the page still behind it. Once it closes,
 * by any means, lets the page scroll again and calls `onClosed`.
 */
function openModal(dialog: HTMLDialogElement, onClosed: () => void): void {
  if (dialog.open) return;
  const root = document.documentElement;
  const { overflow } = root.style;
  root.style.overflow = "hidden";
  dialog.addEventListener(
    "close",
    () => {
      root.style.overflow = overflow;
      onClosed();
    },
    { once: true },
  );
  dialog.showModal();
}

interface CaseCardProps {
  study: CaseStudy;
  /** The card's place in the list, for the stagger of its reveal. */
  index: number;
  /** The card's button, which takes focus again when the dialog closes. */
  button: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}

function CaseCard({ study, index, button, onOpen }: CaseCardProps) {
  const { problem, result, line } = cardFacts(study);
  const titleId = `${study.id}-title`;
  const openId = `${study.id}-open`;

  return (
    // Not in the tab order: a highlight's jump moves focus here.
    <Card
      tone="gold"
      id={study.id}
      tabIndex={-1}
      className="case reveal"
      style={staggerStyle(index)}
      aria-labelledby={titleId}
      onClick={(event) => {
        forwardClick(event, button.current);
      }}
    >
      <div className="case-main">
        <h3 id={titleId} className="case-title">
          {study.title}
        </h3>
        {problem && (
          <div className="case-problem">
            <p className="case-term">{problem.term}</p>
            <FactDetail detail={problem.detail} />
          </div>
        )}
        <Chips
          items={study.stack}
          label={selectedWork.stackLabel}
          className="case-stack"
        />
      </div>
      <div className="case-side">
        <div className="case-lead">
          <p className="case-term">{result.term}</p>
          <p
            className="case-figure"
            data-size={
              study.excerpt.length > maxFigureLength ? "long" : undefined
            }
          >
            {withCode(study.excerpt)}
          </p>
          <p className="case-line">{withCode(line)}</p>
        </div>
        {/* Every card's button has the same text, so its name adds the title. */}
        <button
          ref={button}
          type="button"
          className="case-open"
          aria-haspopup="dialog"
          aria-labelledby={`${openId} ${titleId}`}
          onClick={onOpen}
        >
          <span id={openId}>{selectedWork.open}</span>
          {glyphs.arrow}
        </button>
      </div>
    </Card>
  );
}

/**
 * Returns whether a mouse event is on a dialog's backdrop. Its target is then
 * the dialog itself, but so it is on the dialog's own border and scrollbar,
 * which are inside its box.
 */
function isOnBackdrop(dialog: HTMLDialogElement, event: MouseEvent): boolean {
  if (event.target !== dialog) return false;
  const box = dialog.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX >= box.right ||
    event.clientY < box.top ||
    event.clientY >= box.bottom
  );
}

/**
 * Keeps Tab inside a dialog, as the APG's pattern asks. The modal makes the
 * page inert, but Tab would still leave it for the browser's own controls.
 */
function trapTab(dialog: HTMLDialogElement, event: KeyboardEvent): void {
  if (event.key !== "Tab") return;
  const items = [...dialog.querySelectorAll<HTMLElement>("button, a[href]")];
  const [from, to] = event.shiftKey
    ? [items.at(0), items.at(-1)]
    : [items.at(-1), items.at(0)];
  if (document.activeElement !== from) return;
  event.preventDefault();
  to?.focus();
}

interface CaseDialogProps {
  study: CaseStudy;
  ref: RefObject<HTMLDialogElement | null>;
}

/**
 * Renders the whole study in a dialog that is always in the markup, closed.
 * Without JavaScript and in print, the stylesheets show it under its card.
 */
function CaseDialog({ study, ref }: CaseDialogProps) {
  // Listeners rather than handlers: the backdrop is no element of its own, and
  // a dialog is not a control, for which Escape and the close button are there.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    let isBackdropPressed = false;
    const onPointerDown = (event: PointerEvent) => {
      isBackdropPressed = isOnBackdrop(dialog, event);
    };
    const onClick = (event: MouseEvent) => {
      // A text selection can begin inside and end on the backdrop.
      if (isBackdropPressed && isOnBackdrop(dialog, event)) dialog.close();
      isBackdropPressed = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      trapTab(dialog, event);
    };
    const onBeforePrint = () => {
      // It would cover the studies, which print shows under their cards.
      dialog.close();
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("click", onClick);
    dialog.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeprint", onBeforePrint);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("click", onClick);
      dialog.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeprint", onBeforePrint);
    };
  }, [ref]);

  const titleId = `${study.id}-study-title`;
  return (
    <dialog
      ref={ref}
      id={`${study.id}-study`}
      className="dialog"
      aria-labelledby={titleId}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <h3 id={titleId} className="dialog-title">
            {study.title}
          </h3>
          <button
            type="button"
            className="close"
            aria-label={selectedWork.close}
            onClick={() => ref.current?.close()}
          >
            {glyphs.close}
          </button>
        </header>
        <dl className="facts">
          {study.facts.map((fact) => (
            <div key={fact.term} className={`fact is-${fact.kind}`}>
              <dt>
                <span className="fact-dot" aria-hidden="true" />
                {fact.term}
              </dt>
              <dd>
                <FactDetail detail={fact.detail} />
                {fact.note && <p className="note">{fact.note}</p>}
              </dd>
            </div>
          ))}
        </dl>
        <div className="dialog-stack">
          <h4>{selectedWork.stackLabel}</h4>
          <Chips items={study.stack} />
        </div>
      </div>
    </dialog>
  );
}

function CaseStudyEntry({ study, index }: { study: CaseStudy; index: number }) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => {
    if (!dialog.current) return;
    openModal(dialog.current, () =>
      button.current?.focus({ preventScroll: true }),
    );
  };

  return (
    <>
      <CaseCard study={study} index={index} button={button} onOpen={open} />
      <CaseDialog study={study} ref={dialog} />
    </>
  );
}

/** Renders the case cards, each followed by the dialog that it opens. */
export function SelectedWork() {
  return (
    <Section id="selected-work" heading={selectedWork.heading}>
      <div className="cases">
        {selectedWork.items.map((study, index) => (
          <CaseStudyEntry key={study.id} study={study} index={index} />
        ))}
      </div>
    </Section>
  );
}
