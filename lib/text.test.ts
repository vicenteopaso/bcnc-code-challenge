import { describe, expect, it } from "vitest";
import { normalizeSpaces, paragraphsFromLineBreaks } from "./text";

// REQ-0008-06
describe("normalizeSpaces", () => {
  it("replaces non-breaking and narrow non-breaking spaces with normal spaces", () => {
    expect(normalizeSpaces("EPIC Radio is back")).toBe("EPIC Radio is back");
  });

  it("leaves normal text, newlines and the empty string alone", () => {
    expect(normalizeSpaces("a b\nc")).toBe("a b\nc");
    expect(normalizeSpaces("")).toBe("");
  });
});

// REQ-0009-04
describe("paragraphsFromLineBreaks", () => {
  it("turns blank lines into paragraphs and single line breaks into br", () => {
    expect(paragraphsFromLineBreaks("One.\n\nTwo, line one.\nLine two.")).toBe(
      "<p>One.</p><p>Two, line one.<br>Line two.</p>",
    );
  });

  it("handles Windows line endings and extra blank lines", () => {
    expect(paragraphsFromLineBreaks("A\r\n\r\n\r\nB")).toBe("<p>A</p><p>B</p>");
  });

  it("leaves text that already has block markup alone", () => {
    const html = "<p>One</p>\n\n<p>Two</p>";
    expect(paragraphsFromLineBreaks(html)).toBe(html);
  });

  it("keeps inline markup inside the paragraphs", () => {
    expect(paragraphsFromLineBreaks('See <a href="https://e.test">this</a>.\n\nBye')).toBe(
      '<p>See <a href="https://e.test">this</a>.</p><p>Bye</p>',
    );
  });

  it("leaves single-line text and the empty string alone", () => {
    expect(paragraphsFromLineBreaks("Plain text")).toBe("Plain text");
    expect(paragraphsFromLineBreaks("")).toBe("");
  });
});
