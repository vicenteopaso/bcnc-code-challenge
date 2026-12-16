# ADR-0007: Merge commits and one tag per step

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Status**     | Accepted                                                            |
| **Date**       | 2026-12-16                                                          |
| **Deciders**   | Vicente Opaso                                                       |
| **Area**       | Delivery process                                                    |
| **Related**    | Inditex challenge statement (public repo, tags per step), `docs/RELEASE_PROCESS.md` |

## Context and problem statement

The template squash-merges every pull request, so `main` holds one commit per change. The challenge asks for a public repository where graders can follow the work step by step, with a tag for each step. Squashing throws away the small conventional commits inside each step, which is part of what graders read.

## Decision drivers

- Graders read the history: conventional commits and branches, step by step.
- One tag per step on `main`.
- `main` stays deployable; every change still goes through a reviewed PR.

## Considered options

1. **Merge commits, plus an annotated semver tag on `main` after each step.**
2. **Squash merges plus tags** (template default).
3. **Rebase merges plus tags.**

## Decision

**Chosen option:** "Merge commits plus a tag per step", because it keeps every commit and makes each step's boundary visible as a merge commit.

- Each step is one branch and one PR, merged with a merge commit (no squash, no rebase).
- After merge, `main` gets an annotated tag `v0.N.0` for step N. `v0.0.0` marks the untouched template clone. The first complete app is `v1.0.0`.
- Commits inside a PR stay atomic and follow Conventional Commits, with the AI co-author trailer when AI-assisted.

### Consequences

**Positive**

- Full, readable history; each step is one merge commit and one tag.

**Negative**

- Busier history than squash; fixup commits must be tidied before merge.

## Validation

- `git log --first-parent main` shows one merge per step; `git tag` shows one tag per step.

## Pros and cons of the options

### Squash plus tags

- Good: tidy `main`.
- Bad: hides the commits graders want to read.

### Rebase plus tags

- Good: linear and complete.
- Bad: no visible step boundary; rewrites commit hashes.

## Follow-ups

- [x] `docs/RELEASE_PROCESS.md`, `CONTRIBUTING.md`, `docs/DEPLOYMENT.md` updated
- [ ] In GitHub settings, allow merge commits (and optionally disable squash)
