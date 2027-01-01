import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Root } from "./App.tsx";

test("the details are open at first", () => {
  const html = renderToStaticMarkup(<Root />);

  expect(html).toContain("Hide the details");
  expect(html).toContain("It works.");
});
