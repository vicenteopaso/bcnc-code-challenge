/**
 * Central diagnostics helper (CONSTITUTION-19, ADR-0006).
 * The only module allowed to call console.error / console.warn.
 */

export type LogContext = {
  /** Component or action, e.g. "fetch-top-podcasts". */
  context: string;
  /** Extra metadata. Never secrets or personal data; sensitive keys are redacted. */
  [key: string]: unknown;
};

const SENSITIVE_KEY = /token|secret|password|authorization|api[-_]?key|cookie/i;
const REDACTED = "[redacted]";

function redact(ctx: LogContext): LogContext {
  return Object.fromEntries(
    Object.entries(ctx).map(([key, value]) => [key, SENSITIVE_KEY.test(key) ? REDACTED : value]),
  ) as LogContext;
}

function toError(error: unknown): Error {
  if (error instanceof Error) return error;
  return new Error(typeof error === "string" ? error : "Non-Error value thrown");
}

/** Logs an error with its message, stack trace and context to the console. */
export function logError(error: unknown, ctx: LogContext): void {
  const normalized = toError(error);
  console.error(`[${ctx.context}] ${normalized.message}`, normalized.stack, redact(ctx));
}

/** Logs a warning with its context to the console. */
export function logWarning(message: string, ctx: LogContext): void {
  console.warn(`[${ctx.context}] ${message}`, redact(ctx));
}
