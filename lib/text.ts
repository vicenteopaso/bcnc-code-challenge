/**
 * Replaces non-breaking spaces (U+00A0, U+202F) with normal spaces. Apple's feed text often joins
 * every word with U+00A0, which the browser cannot wrap, so long lines overflow their container
 * (SPEC-0008).
 */
export function normalizeSpaces(text: string): string {
  return text.replace(/[  ]/g, " ");
}

/** Tags that already structure a description into blocks or lines. */
const BLOCK_MARKUP = /<(p|br|div|ul|ol|li|h[1-6]|blockquote|pre)\b/i;

/**
 * Keeps the paragraphs of a plain-text description (REQ-0009-04). Apple sends many episode
 * descriptions as plain text whose paragraphs are separated only by line breaks, which HTML
 * collapses into one block. When the text has no block markup of its own, blank lines become
 * paragraphs and single line breaks become `<br>`. Text that already has block markup is returned
 * unchanged. The result still goes through the sanitizer.
 */
export function paragraphsFromLineBreaks(text: string): string {
  if (BLOCK_MARKUP.test(text) || !/[\r\n]/.test(text)) return text;

  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${paragraph.replace(/[ \t]*\n[ \t]*/g, "<br>")}</p>`)
    .join("");
}
