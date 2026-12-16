# Feature Specs

One folder per feature or significant change: `docs/specs/NNNN-short-slug/` containing `spec.md`, `plan.md`, and `tasks.md`.

The process is defined in [`../SDD_GUIDE.md`](../SDD_GUIDE.md). Start a new spec by copying [`_template/`](./_template/) (or run `/new-spec` in Claude Code).

## Rules

- Numbers are sequential and never reused. The next number is the highest number in the index below plus one.
- Tier 0 changes (typos, patch bumps, no-behavior refactors) do not need a spec.
- Tier 2 changes also need an ADR; link it from the plan.
- Set the status in the spec header when it changes, and update the index in the same PR.

## Statuses

| Status        | Meaning                                              |
| ------------- | ---------------------------------------------------- |
| `draft`       | Being written; open questions allowed               |
| `approved`    | Clarified and reviewed; ready to plan or implement  |
| `implemented` | Shipped; acceptance criteria demonstrated           |
| `superseded`  | Replaced by a later spec (link to it in the header) |

## Index

| #   | Title | Status | Tier | Links |
| --- | ----- | ------ | ---- | ----- |
| 0001 | [Project scaffold](./0001-project-scaffold/spec.md) | implemented | 2 | ADR-0004 to ADR-0009 |
| 0002 | [Data layer, one-day cache and routing skeleton](./0002-data-layer-and-cache/spec.md) | implemented | 2 | ADR-0010 |
| 0003 | [Home view with filter and counter](./0003-home-view/spec.md) | implemented | 2 | ADR-0011 |
| 0004 | [Podcast view with sidebar and episode list](./0004-podcast-view/spec.md) | implemented | 2 | ADR-0011 |
| 0005 | [Episode view with sanitized description and audio player](./0005-episode-view/spec.md) | implemented | 2 | ADR-0009 |
| 0006 | [Navigation indicator](./0006-navigation-indicator/spec.md) | implemented | 2 | ADR-0012 |
| 0007 | [Final README, requirements checklist and deployment](./0007-final-readme-and-deployment/spec.md) | implemented | 2 | ADR-0007 |
| 0008 | [UI polish](./0008-ui-polish/spec.md) | implemented | 2 | ADR-0013 |
| 0009 | [Challenge fidelity fixes after the production audit](./0009-challenge-fidelity-fixes/spec.md) | implemented | 1 | ADR-0014 |
