import { describe, expect, it } from "vitest";
import { sanitizeHtml } from "./sanitize-html";

// REQ-0005-05
describe("sanitizeHtml", () => {
  it("keeps the allowed formatting tags", () => {
    const html =
      "<p>One<br>two <strong>b</strong> <b>b</b> <em>e</em> <i>i</i> <u>u</u></p><ul><li>x</li></ul><ol><li>y</li></ol>";

    expect(sanitizeHtml(html)).toBe(
      "<p>One<br />two <strong>b</strong> <b>b</b> <em>e</em> <i>i</i> <u>u</u></p><ul><li>x</li></ul><ol><li>y</li></ol>",
    );
  });

  it("removes scripts and their content", () => {
    expect(sanitizeHtml("<p>Hi</p><script>steal()</script>")).toBe("<p>Hi</p>");
  });

  it("removes event handlers and disallowed elements but keeps their text", () => {
    const output = sanitizeHtml(
      '<p onclick="x()">A</p><img src=x onerror="y()"><div>B</div><iframe src="https://e.test"></iframe>',
    );

    expect(output).toBe("<p>A</p>B");
  });

  it("removes style tags and style attributes", () => {
    expect(sanitizeHtml('<style>p{display:none}</style><p style="color:red">A</p>')).toBe(
      "<p>A</p>",
    );
  });

  it.each([
    ["javascript", '<a href="javascript:alert(1)">l</a>'],
    ["mixed-case javascript", '<a href="JaVaScRiPt:alert(1)">l</a>'],
    ["data", '<a href="data:text/html;base64,PHNjcmlwdD4=">l</a>'],
    ["protocol-relative", '<a href="//evil.test/x">l</a>'],
  ])("drops the href of a %s link", (_name, html) => {
    expect(sanitizeHtml(html)).not.toMatch(/href=/i);
    expect(sanitizeHtml(html)).toContain(">l</a>");
  });

  // AC-0005-02
  it("opens http(s) links in a new tab without access to the opener", () => {
    const output = sanitizeHtml('<a href="https://example.com/a?b=1" onclick="x()">l</a>');

    expect(output).toContain('href="https://example.com/a?b=1"');
    expect(output).toContain('rel="noopener noreferrer"');
    expect(output).toContain('target="_blank"');
    expect(output).not.toContain("onclick");
  });

  it("allows mailto links", () => {
    expect(sanitizeHtml('<a href="mailto:a@example.com">mail</a>')).toContain(
      'href="mailto:a@example.com"',
    );
  });

  it("replaces attacker-supplied rel and target", () => {
    const output = sanitizeHtml('<a href="https://e.test" rel="opener" target="_self">l</a>');

    expect(output).toContain('rel="noopener noreferrer"');
    expect(output).toContain('target="_blank"');
  });

  it("returns an empty string for empty input and escapes stray angle brackets as text", () => {
    expect(sanitizeHtml("")).toBe("");
    expect(sanitizeHtml("1 < 2 & 3")).toBe("1 &lt; 2 &amp; 3");
  });

  // REQ-0008-06
  it("turns non-breaking spaces, literal or as an entity, into normal spaces", () => {
    expect(sanitizeHtml("<p>a\u00a0b&nbsp;c</p>")).toBe("<p>a b c</p>");
  });
});

// REQ-0009-04
describe("sanitizeHtml with plain text", () => {
  it("keeps the paragraphs of a plain-text description", () => {
    expect(sanitizeHtml("First.\n\nSecond\nline")).toBe("<p>First.</p><p>Second<br />line</p>");
  });

  it("still removes unsafe markup after adding paragraphs", () => {
    expect(sanitizeHtml("Hi\n\n<script>steal()</script>there")).toBe("<p>Hi</p><p>there</p>");
  });
});
