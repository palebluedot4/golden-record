import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { Root } from "./App.tsx";
import { type Resume, resume } from "./content/resume.ts";
import { sections } from "./sections.ts";

/** Returns the text a reader sees in some HTML. */
function textOf(html: string): string {
  return html
    .replaceAll(/<[^>]*>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

/** Returns a line of the copy as the page shows it. */
function shown(line: string): string {
  return line.replaceAll("`", "");
}

/** Renders the page with changed copy, in modules loaded afresh. */
async function renderWith(changes: Partial<Resume>): Promise<string> {
  vi.doMock("./content/resume.ts", () => ({
    resume: { ...resume, ...changes },
  }));
  const app = await import("./App.tsx");
  return renderToStaticMarkup(<app.Root />);
}

describe("the prerendered page", () => {
  const html = renderToStaticMarkup(<Root />);

  test("has the sections that the nav lists, in its order", () => {
    const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)];

    expect(headings.map(([, heading = ""]) => textOf(heading))).toEqual(
      sections.map((section) => section.label),
    );
  });

  test.each(resume.selectedWork.items)(
    "holds the whole case study: $title",
    (study) => {
      const dialog = html
        .split("<dialog")
        .find((part) => part.includes(`id="${study.id}-study"`));
      const text = textOf(dialog ?? "");

      for (const fact of study.facts) {
        for (const line of [fact.detail].flat())
          expect(text).toContain(shown(line));
      }
    },
  );

  test.each(resume.highlights.items)(
    "has the evidence that a highlight links to: $figure",
    ({ href }) => {
      expect(html).toContain(`href="${href}"`);
      expect(html).toContain(`id="${href.slice(1)}"`);
    },
  );

  test("hides no section before a script runs", () => {
    expect(html).not.toContain("data-seen");
  });
});

describe("a mistake in the copy fails the build", () => {
  // The page under test above has loaded the real copy.
  beforeEach(() => {
    vi.resetModules();
  });

  test("a highlight that links to nothing", async () => {
    const items = [{ figure: "1", label: "one", href: "#missing" }];
    const highlights = { ...resume.highlights, items };

    await expect(renderWith({ highlights })).rejects.toThrow("#missing");
  });

  test("an excerpt that no result holds", async () => {
    const items = resume.selectedWork.items.map((study) => ({
      ...study,
      excerpt: "not in any result",
    }));
    const selectedWork = { ...resume.selectedWork, items };

    await expect(renderWith({ selectedWork })).rejects.toThrow(
      "not in any result",
    );
  });
});
