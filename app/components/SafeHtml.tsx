import { sanitizeHtml } from "@/lib/sanitize-html";

/**
 * Renders third-party HTML after sanitizing it. This is the only place in the codebase that
 * renders raw HTML (ADR-0009); everything else keeps `react/no-danger` enabled.
 */
export function SafeHtml({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={className}
      // eslint-disable-next-line react/no-danger -- ADR-0009: the single raw-HTML path; the input is sanitized on the line below.
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
