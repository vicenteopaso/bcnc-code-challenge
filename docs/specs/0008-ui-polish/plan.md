# Plan: SPEC-0008 UI polish

| Field  | Value                                                                              |
| ------ | ---------------------------------------------------------------------------------- |
| Spec   | [spec.md](./spec.md)                                                               |
| ADR    | [ADR-0013](../../adr/0013-violet-accent-sticky-header-and-squarer-controls.md)     |
| Status | implemented                                                                              |

## 1. Approach

CSS-token changes plus one pure normalisation function. Tokens first (colour, header height), then the header and indicator, then the input, then whitespace normalisation in the domain layer (mappers and sanitizer), then tests.

## 2. Constitution check

| Invariant group           | Complies? | Notes                                                    |
| ------------------------- | --------- | -------------------------------------------------------- |
| Governance (01–03, 16–18) | Yes       | Spec and ADR first; docs updated                         |
| Architecture (04–07)      | Yes       | Normalisation in `lib` (pure); styles through tokens     |
| Security (08–10, 19)      | Yes       | Sanitizer allow-list unchanged                           |
| Quality (12–14)           | Yes       | Unit, e2e and axe tests                                  |

## 3. Design

- `styles/tokens.css`: accent, hover, tint, `--header-height`.
- `Header.module.css`, `NavigationIndicator.module.css`, `PodcastView.module.css`, `globals.css`.
- `FilterBar.module.css`.
- `lib/podcasts/text.ts` (`normalizeSpaces`), used by `mappers.ts`; `lib/sanitize-html.ts` normalises entities in output.

## 4. Testing strategy

Unit tests for `normalizeSpaces`, mapper and sanitizer; e2e for the sticky bar and sidebar offset and an NBSP fixture; axe.

## 5. Rollout and rollback

Revert the merge commit.
