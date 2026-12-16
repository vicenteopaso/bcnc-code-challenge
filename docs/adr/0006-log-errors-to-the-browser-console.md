# ADR-0006: Log errors to the browser console through one helper

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Accepted                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | Error handling · Constitution amendment                             |
| **Related**    | CONSTITUTION-11 (retired), CONSTITUTION-19 (new), `docs/ERROR_HANDLING.md` |

## Context and problem statement

CONSTITUTION-11 says diagnostic detail must go only to server-side logs and observability tooling, and the docs ban `console.*` in application code. The challenge statement says the opposite for this app: errors are shown only in the browser console, with message and stack trace, and the grading guide also asks for a clean console otherwise. The app has no backend of its own, no error tracker, and no secrets, so there is nothing to leak and nowhere else to send errors. Leaving the invariant as it is would make the required behaviour unconstitutional.

## Decision drivers

- Challenge requirement: errors go to the browser console, with message and trace.
- Grading: clean console (no stray logs, warnings, or noise).
- Keep "no silent failures" and "generic messages for users".
- Change the Constitution only through its amendment process.

## Considered options

1. **Retire CONSTITUTION-11 and add CONSTITUTION-19**, which allows browser-console diagnostics through one helper.
2. **Keep CONSTITUTION-11** and send errors to a hosted error tracker.
3. **Edit CONSTITUTION-11 in place.**

## Decision

**Chosen option:** "Retire CONSTITUTION-11 and add CONSTITUTION-19", because the challenge explicitly requires console output, and the amendment process forbids changing an invariant's meaning in place.

New invariant:

> CONSTITUTION-19: Errors MUST NOT fail silently. User-facing error messages MUST be generic. Diagnostic detail (message, stack trace, context) MUST be written only through the central logging helper, which prints it to the browser console on the client and to the server log during rendering. Diagnostics MUST NOT include secrets or environment values.

Rules that follow from it:

- `lib/error-logging.ts` (`logError`, `logWarning`) is the only module allowed to call `console.error` / `console.warn`. ESLint `no-console` stays on everywhere else.
- No `console.log` in application code. The console stays clean unless something failed.
- The UI shows a generic message (or nothing, where the challenge says errors are console-only) and never `error.message`.

### Consequences

**Positive**

- Meets the challenge; one place to change if a tracker is added later.

**Negative**

- No aggregated view of production errors. Acceptable for a challenge app with no users.

## Validation

- Unit test: `logError` prints message and stack through `console.error`.
- Lint: `no-console` fails anywhere outside the helper.
- E2E: no console errors or warnings on the happy path.

## Pros and cons of the options

### Hosted error tracker

- Good: keeps the original invariant.
- Bad: contradicts the challenge, adds a service and a dependency.

### Edit in place

- Good: smaller diff.
- Bad: breaks the amendment rule that IDs keep their meaning.

## Follow-ups

- [x] `docs/CONSTITUTION.md`: retire 11, add 19
- [x] `sdd.yaml` enforcement map updated
- [x] `docs/ERROR_HANDLING.md`, `docs/AI_GUARDRAILS.md`, `docs/ENGINEERING_STANDARDS.md` updated
