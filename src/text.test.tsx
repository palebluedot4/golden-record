import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { breakAfterSlashes, withCode, withNames } from "./text.tsx";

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

describe("withNames", () => {
  test("marks each whole name outside code", () => {
    expect(html(withNames("pulsar, pulsars and `pulsar`", ["pulsar"]))).toBe(
      '<span class="name-ref">pulsar</span>, pulsars and <code>pulsar</code>',
    );
  });

  test("takes a name literally, not as a pattern", () => {
    expect(html(withNames("aXb a.b", ["a.b"]))).toBe(
      'aXb <span class="name-ref">a.b</span>',
    );
  });

  test("marks nothing when there are no names", () => {
    expect(html(withNames("two words", []))).toBe("two words");
  });
});

test("breakAfterSlashes lets an address wrap after each slash", () => {
  expect(html(breakAfterSlashes("example.com/a/b"))).toBe(
    "example.com/<wbr/>a/<wbr/>b",
  );
});
