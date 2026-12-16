import sanitize from "sanitize-html";
import { normalizeSpaces } from "./text";

/** Formatting tags only: no scripts, styles, media, forms or embeds (ADR-0009). */
const ALLOWED_TAGS = ["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "a"];

const OPTIONS: sanitize.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: { a: ["href", "rel", "target"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  // Links open in a new tab and cannot reach back to the opener.
  transformTags: {
    a: sanitize.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
  },
};

/**
 * Makes third-party episode HTML safe to render: keeps formatting tags and http(s)/mailto links,
 * removes everything else. The single sanitizer in the codebase (ADR-0009).
 */
export function sanitizeHtml(html: string): string {
  // Non-breaking spaces (including the &nbsp; entity, decoded by the sanitizer) cannot wrap.
  return normalizeSpaces(sanitize(html, OPTIONS));
}
