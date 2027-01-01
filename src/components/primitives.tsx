// The small pieces of markup that the sections are built from.

import type { HTMLAttributes, ReactNode } from "react";
import type { Fact, Period } from "../content/resume.ts";
import { withCode } from "../text.tsx";

const toneClasses = {
  gold: "card lit gold",
  purple: "panel lit purple",
} as const;

interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Gold for an outer card, purple for a panel nested in one. */
  tone: keyof typeof toneClasses;
  as?: "article" | "section" | "li";
  /** The block's own classes, which go after the tone's. */
  className: string;
  children: ReactNode;
}

/** Renders a card with its gradient frame and pointer light. */
export function Card({
  tone,
  as: Tag = "article",
  className,
  children,
  ...attributes
}: CardProps) {
  return (
    <Tag className={`${toneClasses[tone]} ${className}`} {...attributes}>
      <span className="frame" aria-hidden="true" />
      {children}
    </Tag>
  );
}

/** Renders a period as written, each date in it as a `<time>`. */
export function PeriodText({ period }: { period: Period }) {
  return period.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <time key={part.datetime} dateTime={part.datetime}>
        {part.text}
      </time>
    ),
  );
}

/** Renders a fact's detail: a sentence as a paragraph, several as a list. */
export function FactDetail({ detail }: { detail: Fact["detail"] }) {
  if (typeof detail === "string") return <p>{withCode(detail)}</p>;
  return (
    <ul>
      {detail.map((line) => (
        <li key={line}>{withCode(line)}</li>
      ))}
    </ul>
  );
}

interface ChipsProps {
  items: readonly string[];
  /** Names the list where no heading does. */
  label?: string;
  className?: string;
}

/** Renders a list of short items, such as a stack. */
export function Chips({ items, label, className = "" }: ChipsProps) {
  return (
    <ul className={`chips ${className}`.trim()} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
