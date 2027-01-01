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

/**
 * Renders what is between backticks as inline code. Throws on an unpaired
 * backtick, which fails the build.
 */
export function withCode(text: string): ReactNode[] {
  const pieces = split(text, /`([^`]*)`/);
  if (pieces.some((piece) => !piece.isMatch && piece.text.includes("`")))
    throw new Error(`Unpaired backtick in: ${text}`);
  return pieces.map((piece) =>
    piece.isMatch ? <code key={piece.start}>{piece.text}</code> : piece.text,
  );
}

/** Renders an address that wraps only after a slash, never inside a word. */
export function breakAfterSlashes(address: string): ReactNode[] {
  return split(address, /(\/)/).flatMap((piece) =>
    piece.isMatch ? [piece.text, <wbr key={piece.start} />] : [piece.text],
  );
}
