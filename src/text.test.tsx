import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { breakAfterSlashes, withCode } from "./text.tsx";

function html(nodes: ReactNode): string {
  return renderToStaticMarkup(nodes);
}

describe("withCode", () => {
  test("renders what is between backticks as code", () => {
    expect(html(withCode("Run `make check`, then `make check`."))).toBe(
      "Run <code>make check</code>, then <code>make check</code>.",
    );
  });

  test("leaves a text without backticks alone", () => {
    expect(html(withCode("No code"))).toBe("No code");
  });

  test.each(["a ` b", "`a` b ` c"])(
    "throws on an unpaired backtick: %s",
    (text) => {
      expect(() => withCode(text)).toThrow("Unpaired backtick");
    },
  );
});

test("breakAfterSlashes lets an address wrap after each slash", () => {
  expect(html(breakAfterSlashes("example.com/a/b"))).toBe(
    "example.com/<wbr/>a/<wbr/>b",
  );
});
