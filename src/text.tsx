// How the copy's plain strings become markup. Nothing here changes a word.

import type { ReactNode } from "react";

interface Piece {
  text: string;
  /** Where the piece starts. Its key, since the same words can come twice. */
  start: number;
  isMatch: boolean;
}

/**
 * Splits a text into what a pattern's one capturing group matches and what lies
 * between the matches.
 */
function split(text: string, pattern: RegExp): Piece[] {
  let end = 0;
  return text.split(pattern).map((piece, index) => {
    const start = end;
    end += piece.length;
    return { text: piece, start, isMatch: index % 2 === 1 };
  });
}

/** Splits a text into inline code, without its backticks, and the rest. */
function splitCode(text: string): Piece[] {
  const pieces = split(text, /`([^`]*)`/);
  if (pieces.some((piece) => !piece.isMatch && piece.text.includes("`")))
    throw new Error(`Unpaired backtick in: ${text}`);
  return pieces;
}

/**
 * Renders what is between backticks as inline code. Throws on an unpaired
 * backtick, which fails the build.
 */
export function withCode(text: string): ReactNode[] {
  return splitCode(text).map((piece) =>
    piece.isMatch ? <code key={piece.start}>{piece.text}</code> : piece.text,
  );
}

/** Renders inline code as `withCode` does, and marks each of the names. */
export function withNames(text: string, names: readonly string[]): ReactNode[] {
  // No name would make a pattern that matches between any two words.
  if (names.length === 0) return withCode(text);
  const escaped = names.map((name) =>
    name.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`),
  );
  const pattern = new RegExp(String.raw`\b(${escaped.join("|")})\b`);
  return splitCode(text).flatMap((piece) =>
    piece.isMatch
      ? [<code key={piece.start}>{piece.text}</code>]
      : split(piece.text, pattern).map((part) =>
          part.isMatch ? (
            <span key={piece.start + part.start} className="name-ref">
              {part.text}
            </span>
          ) : (
            part.text
          ),
        ),
  );
}

/** Renders an address that wraps only after a slash, never inside a word. */
export function breakAfterSlashes(address: string): ReactNode[] {
  return split(address, /(\/)/).flatMap((piece) =>
    piece.isMatch ? [piece.text, <wbr key={piece.start} />] : [piece.text],
  );
}
