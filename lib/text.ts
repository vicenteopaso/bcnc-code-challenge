/**
 * Replaces non-breaking spaces (U+00A0, U+202F) with normal spaces. Apple's feed text often joins
 * every word with U+00A0, which the browser cannot wrap, so long lines overflow their container
 * (SPEC-0008).
 */
export function normalizeSpaces(text: string): string {
  return text.replace(/[  ]/g, " ");
}
