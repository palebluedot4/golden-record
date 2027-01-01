import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resume, type Fact } from "../src/content/resume.ts";

// Smoke tests of the built site, run by `make e2e` after a build. The page's
// copy comes from src/content/resume.ts and index.html, never restated here.

const dist = new URL("../dist/", import.meta.url);
const source = new URL("../index.html", import.meta.url);

// dist/ answers for the fake origin in playwright.config.ts; every other
// request is refused, so the page loads nothing from the network, and the
// console test catches it if it tries. Each answer carries the site's Content
// Security Policy, so that the same test catches what the policy blocks.
test.beforeEach(async ({ context, baseURL }) => {
  const policy = /^ +Content-Security-Policy: (.+)$/m.exec(
    await readFile(new URL("_headers", dist), "utf8"),
  )?.[1];
  if (!policy) throw new Error("dist/_headers has no Content-Security-Policy");
  const headers = { "Content-Security-Policy": policy };
  await context.route("**", (route) => route.abort());
  await context.route(`${baseURL}/**`, async (route) => {
    let { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/")) pathname += "index.html";
    const path = fileURLToPath(new URL(`.${pathname}`, dist));
    try {
      await route.fulfill({ path, headers });
    } catch {
      const notFound = fileURLToPath(new URL("404.html", dist));
      await route.fulfill({ status: 404, path: notFound, headers });
    }
  });
});

/** Returns what a crawler reads: title, description, address and Open Graph. */
async function head(page: Page) {
  return {
    title: await page.title(),
    description: await page
      .locator('meta[name="description"]')
      .getAttribute("content"),
    canonical: await page.locator('link[rel="canonical"]').getAttribute("href"),
    openGraph: await page
      .locator('meta[property^="og:"]')
      .evaluateAll((metas) =>
        metas.map((meta) => [
          meta.getAttribute("property"),
          meta.getAttribute("content"),
        ]),
      ),
  };
}

/** Returns a line of copy as the page shows it, without its backticks. */
const shown = (text: string) => text.replaceAll("`", "");

/**
 * Expects each case study in full, in order: the closed dialogs, which the
 * stylesheets show under each card where no script can open them.
 */
async function expectEveryStudyShown(page: Page) {
  const studies = resume.selectedWork.items;
  const dialogs = page.locator("dialog");
  await expect(dialogs).toHaveCount(studies.length);
  for (const [i, study] of studies.entries()) {
    const dialog = dialogs.nth(i);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("dt")).toHaveText(
      study.facts.map((fact) => fact.term),
    );
    // Typed as Fact, so the optional note is visible to the check below.
    const facts: readonly Fact[] = study.facts;
    for (const [j, fact] of facts.entries()) {
      const detail = dialog.locator("dd").nth(j);
      const lines =
        typeof fact.detail === "string" ? [fact.detail] : fact.detail;
      for (const line of lines) await expect(detail).toContainText(shown(line));
      if (fact.note) await expect(detail).toContainText(shown(fact.note));
    }
  }
}

/** Returns an element's box in the viewport. Throws if it is not shown. */
async function boxOf(element: Locator) {
  const box = await element.boundingBox();
  if (!box) throw new Error(`Not shown: ${element.toString()}`);
  return box;
}

/**
 * Waits for the page to stop scrolling, and returns where it did. On a busy
 * machine a scroll can take a while to start, or pause on its way, so the page
 * has to be still for most of a second.
 */
async function restingScrollY(page: Page) {
  let last = NaN;
  let stillReadings = 0;
  await expect
    .poll(
      async () => {
        const y = await page.evaluate(() => window.scrollY);
        stillReadings = y === last ? stillReadings + 1 : 0;
        last = y;
        return stillReadings;
      },
      { intervals: [200], timeout: 10_000 },
    )
    .toBeGreaterThanOrEqual(4);
  return last;
}

/**
 * How far back, in pixels, the page may move from where the reader took it. A
 * jump that pulls it back to its target moves it further. Forward is no fault:
 * what is left of the scroll that was running can still add to it.
 */
const slack = 50;

/** Expects hydration to have committed, which marks every section. */
async function expectHydrated(page: Page) {
  await expect(page.locator("section.section").last()).toHaveAttribute(
    "data-seen",
  );
}

/** Expects some pixel of the starfield's canvas to be no longer transparent. */
async function expectStarfieldDrawn(page: Page) {
  await expect
    .poll(() =>
      page.locator("canvas.starfield").evaluate((canvas: HTMLCanvasElement) => {
        const pixels = canvas
          .getContext("2d")
          ?.getImageData(0, 0, canvas.width, canvas.height).data;
        return pixels?.some((value, i) => i % 4 === 3 && value > 0);
      }),
    )
    .toBe(true);
}

/**
 * Expects every section's revealed blocks to end fully opaque, once the
 * page has hydrated and hidden those below the fold. With `scroll`, each is
 * first scrolled as far up as a reader can bring it: its top to the top of
 * the viewport or, near the end of the page, the page to its bottom.
 * Without it, each must be opaque where it sits.
 */
async function expectEverySectionShown(page: Page, scroll: boolean) {
  await page.goto("/");
  await expectHydrated(page);
  if (scroll) {
    // Every block below the fold has faded out first, so each check below
    // sees a reveal, not the opacity the prerender starts at.
    await expect
      .poll(() =>
        page
          .locator('.section[data-seen="false"] .reveal')
          .evaluateAll(
            (blocks) =>
              blocks.length > 0 &&
              blocks.every((block) => getComputedStyle(block).opacity === "0"),
          ),
      )
      .toBe(true);
  }
  const sections = await page.locator("section.section").all();
  expect(sections.length).toBeGreaterThan(0);
  for (const section of sections) {
    const blocks = await section.locator(".reveal").all();
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      if (scroll) {
        await block.evaluate((el) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          const bottom =
            document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: Math.min(top, bottom), behavior: "instant" });
        });
      }
      // toBeVisible would pass at opacity 0, so the opacity is checked itself.
      await expect(block).toHaveCSS("opacity", "1");
    }
  }
}

/** Returns the WCAG 2.2 A and AA violations that axe finds on the page. */
async function axeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations;
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // With scripts off, the DOM is the HTML as served, before any hydration.
  test("the served HTML holds the head tags and every heading", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(resume.name);
    await expect(page.locator("h2")).toHaveText([
      resume.highlights.heading,
      resume.selectedWork.heading,
      resume.experience.heading,
      resume.howIWork.heading,
      resume.education.heading,
      resume.contact.heading,
    ]);

    const built = await head(page);
    expect(built.title).not.toBe("");
    expect(built.description).toBeTruthy();
    expect(built.openGraph).toContainEqual(["og:url", built.canonical]);
    expect(built.openGraph.map(([property]) => property)).toEqual([
      "og:type",
      "og:url",
      "og:title",
      "og:description",
      "og:image",
    ]);
    await page.setContent(await readFile(source, "utf8"));
    expect(built).toEqual(await head(page));
  });

  // The canvas is in the served HTML; a script draws the stars on it.
  test("the starfield's canvas is in the served HTML", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas.starfield")).toHaveCount(1);
  });

  // The dialogs are in the served HTML, closed; the <noscript> stylesheet
  // shows them, and hides the buttons that cannot open them.
  test("every case study is shown in full", async ({ page }) => {
    await page.goto("/");
    await expectEveryStudyShown(page);
    await expect(page.locator(".case-open")).toHaveCount(
      resume.selectedWork.items.length,
    );
    for (const button of await page.locator(".case-open").all()) {
      await expect(button).toBeHidden();
    }
  });

  // The prerender shows the figures as written; only a script counts them.
  test("the served highlight figures are the copy's", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".stat-figure .count-live")).toHaveText(
      resume.highlights.items.map((item) => item.figure),
    );
  });
});

test("every section ends fully visible once scrolled to", async ({ page }) => {
  await expectEverySectionShown(page, true);
});

test("printing shows every case study in full, and no nav", async ({
  page,
}) => {
  await page.goto("/");
  await expectHydrated(page);
  await page.emulateMedia({ media: "print" });
  await expectEveryStudyShown(page);
  await expect(page.locator(".nav")).toBeHidden();
});

test("a case card opens its study, and Escape closes it", async ({ page }) => {
  await page.goto("/");
  await expectHydrated(page);
  const studies = resume.selectedWork.items;
  for (const [i, study] of studies.entries()) {
    const button = page.locator(".case-open").nth(i);
    await button.click();
    const dialog = page.getByRole("dialog", { name: study.title });
    await expect(dialog).toBeVisible();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test("a click on the backdrop closes a study; one on its scrollbar does not", async ({
  page,
}) => {
  await page.goto("/");
  await expectHydrated(page);
  await page.locator(".case-open").first().click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toBeVisible();
  // Past the opening animation, which scales the box.
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el).transform))
    .toBe("none");
  // A press on the dialog's own scrollbar or border targets the dialog,
  // as one on the backdrop does; a scrollbar is not something the mouse
  // can reliably hit here, so the events are sent as such a press makes
  // them.
  await dialog.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const at = { clientX: box.right - 4, clientY: box.top + box.height / 2 };
    el.dispatchEvent(new PointerEvent("pointerdown", at));
    el.dispatchEvent(new MouseEvent("click", at));
  });
  await expect(dialog).toBeVisible();
  const box = await boxOf(dialog);
  await page.mouse.click(box.x - 8, box.y + box.height / 2);
  await expect(dialog).toBeHidden();
});

test("a jump leaves its target clear of the nav", async ({ page }) => {
  await page.goto("/");
  await expectHydrated(page);
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  const heading = page.locator("#experience h2");
  await expect(heading).toBeFocused();
  const gap = async () => {
    const navBox = await boxOf(nav);
    const { y } = await boxOf(page.locator("#experience"));
    return y - (navBox.y + navBox.height);
  };
  await expect.poll(gap).toBeLessThan(40);
  // On its way, the section passes the right place even if it stops elsewhere.
  await restingScrollY(page);
  expect(await gap()).toBeGreaterThanOrEqual(0);
  expect(await gap()).toBeLessThan(40);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every section is fully visible without scrolling", async ({ page }) => {
    await expectEverySectionShown(page, false);
  });

  // With nothing animating, contrast is measured on the final colors. axe
  // cannot decide it for text over a gradient, as on the cards and in the hero,
  // and does not count that as a violation.
  test("axe finds no WCAG 2.2 A or AA violations", async ({ page }) => {
    await page.goto("/");
    expect(await axeViolations(page)).toEqual([]);
  });

  test("the print stylesheet passes axe too", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ media: "print" });
    expect(await axeViolations(page)).toEqual([]);
  });
});

// A hydration mismatch shows only as a console error.
test("the page hydrates with no console error or uncaught exception", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    // The site ships no favicon; a browser that asks for one gets a 404,
    // which says nothing about hydration.
    if (
      new URL(message.location().url || "about:blank").pathname ===
      "/favicon.ico"
    )
      return;
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expectHydrated(page);
  // An effect draws it, after the one that marks the sections. Without this
  // wait, an error in such an effect could come too late to be seen.
  await expectStarfieldDrawn(page);
  expect(errors).toEqual([]);
});

test("an unknown address says so, and leads back to the page", async ({
  page,
}) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Page not found",
  );
  expect(await axeViolations(page)).toEqual([]);
  await page.getByRole("link", { name: /resume/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(resume.name);
});

test("the starfield is drawn once the page has hydrated", async ({ page }) => {
  await page.goto("/");
  await expectHydrated(page);
  await expectStarfieldDrawn(page);
});

test("a nav item clicked becomes the current one", async ({ page }) => {
  await page.goto("/");
  await expectHydrated(page);
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  // The nav shows once the highlights reach the scroll-spy's line.
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const link = nav.getByRole("link", {
    name: resume.education.heading,
    exact: true,
  });
  await link.click();
  await expect(link).toHaveAttribute("aria-current", "true");
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
});

test("scrolling on during a jump leaves the page where the reader takes it", async ({
  page,
}) => {
  await page.goto("/");
  await expectHydrated(page);
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  // How far back the page ever moves, since a later key could hide it.
  const path = await page.evaluateHandle(() => {
    const seen = { furthest: window.scrollY, back: 0 };
    window.addEventListener("scroll", () => {
      seen.furthest = Math.max(seen.furthest, window.scrollY);
      seen.back = Math.max(seen.back, seen.furthest - window.scrollY);
    });
    return seen;
  });
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  // The reader pages on past the section while the jump is still running.
  // (Headless Chromium lets a smooth scroll in flight swallow the wheel.)
  await page.keyboard.press("PageDown");
  const experience = page.locator("#experience");
  // A busy browser can drop a key that comes while the page still scrolls.
  await expect(async () => {
    await page.keyboard.press("PageDown");
    await restingScrollY(page);
    expect((await boxOf(experience)).y).toBeLessThan(-slack);
  }).toPass();
  // Longer than a jump's settling takes: a correction left pending would
  // pull the section back under the nav by then.
  await page.waitForTimeout(2500);
  expect(await path.evaluate((seen) => seen.back)).toBeLessThan(slack);
  expect((await boxOf(experience)).y).toBeLessThan(0);
});

// As a drag on an overlay scrollbar does, which sends no event to see.
test("moving the page during a jump, with no input to show for it, leaves it there", async ({
  page,
}) => {
  await page.goto("/");
  await expectHydrated(page);
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  // Well past the section, at once, while the jump is still running.
  const taken = await page.locator("#experience").evaluate((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = Math.round(top + window.innerHeight);
    window.scrollTo({ top: y, behavior: "instant" });
    return y;
  });
  // Longer than a jump's settling takes: a correction left pending would
  // pull the section back under the nav by then.
  await page.waitForTimeout(2500);
  const end = await page.evaluate(() => window.scrollY);
  expect(taken - end).toBeLessThan(slack);
});

test("the highlight figures count again after their row only touched the edge", async ({
  page,
}) => {
  await page.goto("/");
  await expectHydrated(page);
  const figures = page.locator(".stat-figure .count-live");
  const copy = resume.highlights.items.map((item) => item.figure);
  // The first count, which starts at zero.
  await expect(figures).not.toHaveText(copy);
  await expect(figures).toHaveText(copy);
  // The page scrolls by whole pixels, so the row is moved to end on one.
  const end = await page.locator(".stats").evaluate((row) => {
    const bottom = () => row.getBoundingClientRect().bottom + window.scrollY;
    document.body.style.paddingTop = `${Math.ceil(bottom()) - bottom()}px`;
    return bottom();
  });
  const scrollTo = (y: number) =>
    page.evaluate((top) => {
      window.scrollTo({ top, behavior: "instant" });
    }, y);
  await scrollTo(end + 600);
  await expect(figures).not.toHaveText(copy);
  await scrollTo(end);
  // Long enough for the browser to report that the row touches the edge.
  await page.waitForTimeout(300);
  expect(
    await page
      .locator(".stats")
      .evaluate((row) => row.getBoundingClientRect().bottom),
  ).toBe(0);
  await scrollTo(0);
  await expect(figures).toHaveText(copy);
});

// The browser's own way to open a link in a new tab.
for (const { kind, name, from } of [
  { kind: "the scroll cue", name: resume.scrollCue, from: "#top" },
  {
    kind: "a highlight",
    name: resume.highlights.items[0].label,
    from: "#top",
  },
  {
    kind: "a nav item",
    name: resume.education.heading,
    from: "#selected-work",
  },
  { kind: "the nav's name", name: resume.name, from: "#selected-work" },
])
  test(`Control- or Command-clicking ${kind} opens it in a new tab`, async ({
    page,
    context,
  }) => {
    await page.goto("/");
    await expectHydrated(page);
    // The nav shows only once the page has scrolled.
    await page
      .locator(from)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    const link = page.getByRole("link", { name });
    const [tab] = await Promise.all([
      context.waitForEvent("page", { timeout: 5000 }),
      link.click({ modifiers: ["ControlOrMeta"] }),
    ]);
    await tab.close();
    // A jump would have moved focus to its target.
    await expect(link).toBeFocused();
  });

test.describe("on a very tall window", () => {
  // A 4K screen on its side, less the browser's own bars. A tenth of it is
  // taller than the last section and the footer.
  test.use({ viewport: { width: 2160, height: 3700 } });

  test("every section ends fully visible once scrolled to", async ({
    page,
  }) => {
    await expectEverySectionShown(page, true);
  });
});

test.describe("on a short window", () => {
  // A 1366 x 600 screen, less the browser's own bars.
  test.use({ viewport: { width: 1366, height: 460 } });

  // Less than half of the highlights row shows on load; it counts all the
  // same, rather than waiting at zero for more of it to show.
  test("the highlight figures count up to the copy's on load", async ({
    page,
  }) => {
    await page.goto("/");
    await expectHydrated(page);
    // Where the row starts depends on how the system's font wraps the text
    // above it, so the window is made to end inside the row.
    const row = await boxOf(page.locator(".stats"));
    await page.setViewportSize({
      width: 1366,
      height: Math.round(row.y + row.height / 4),
    });
    await page.reload();
    await expectHydrated(page);
    const shownShare = await page.locator(".stats").evaluate((el) => {
      const { top, bottom, height } = el.getBoundingClientRect();
      return (Math.min(bottom, window.innerHeight) - Math.max(top, 0)) / height;
    });
    expect(shownShare).toBeGreaterThan(0);
    expect(shownShare).toBeLessThan(0.5);
    const figures = page.locator(".stat-figure .count-live");
    const copy = resume.highlights.items.map((item) => item.figure);
    // The figures are the copy's until a count begins, so without this a page
    // that never counts would pass.
    await expect(figures).not.toHaveText(copy);
    await expect(figures).toHaveText(copy);
  });
});

test.describe("zoomed to 400%", () => {
  // A 1280 x 1024 window at 400%, the reflow case of WCAG 1.4.10: every
  // section is many viewports tall.
  test.use({ viewport: { width: 320, height: 256 } });

  test("every section ends fully visible once scrolled to", async ({
    page,
  }) => {
    await expectEverySectionShown(page, true);
  });

  test("a highlight's jump lands on visible evidence", async ({ page }) => {
    await page.goto("/");
    await expectHydrated(page);
    const id = "security";
    await page.locator(`.stat[href="#${id}"]`).click();
    const target = page.locator(`#${id}`);
    await expect(target).toBeFocused();
    await expect.poll(async () => (await boxOf(target)).y).toBeLessThan(256);
    await restingScrollY(page);
    const navBox = await boxOf(
      page.getByRole("navigation", { name: resume.nav.label }),
    );
    const { y } = await boxOf(target);
    expect(y).toBeGreaterThanOrEqual(navBox.y + navBox.height);
    expect(y).toBeLessThan(256);
    await expect
      .poll(() =>
        target.evaluate((el) => {
          const block = el.closest(".reveal");
          return block ? getComputedStyle(block).opacity : "no reveal block";
        }),
      )
      .toBe("1");
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // The pill scrolls sideways there, keeping the current item centered.
  test("the current nav item is centered in the pill", async ({ page }) => {
    await page.goto("/");
    await expectHydrated(page);
    const nav = page.getByRole("navigation", { name: resume.nav.label });
    const list = nav.locator("ul");
    await page
      .locator("#how-i-work")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    const link = nav.getByRole("link", {
      name: resume.howIWork.heading,
      exact: true,
    });
    await expect(link).toHaveAttribute("aria-current", "true");
    await expect
      .poll(async () => {
        const listBox = await boxOf(list);
        const itemBox = await boxOf(link.locator(".."));
        return Math.abs(
          itemBox.x + itemBox.width / 2 - (listBox.x + listBox.width / 2),
        );
      })
      .toBeLessThan(2);
  });
});
