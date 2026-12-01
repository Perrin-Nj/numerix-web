# Implementation Plan: Fifty Approved Real-3D Questions per World

**Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md) | **Tasks**: [tasks.md](tasks.md)

## Summary

Raise every world to >= 50 approved, independently reviewed, real-3D questions. Existing loop (spec 001) is reused: author scene -> render FAST matrix -> gates -> 2-3 independent UI/UX reviewers -> PR -> tag -> owner approves deploy -> seed apply -> live regression. New work: 188 more approved ids, three new content banks, new archetypes, and a parallel release train.

## Technical context

- Web: `src/game/scene-stage/gl3d` (`engine.ts`, `plan.ts`, `plan-world.ts`, per-world `route.ts`, `scenes/*`, `kit.ts`, `geo.ts`, `tokens.ts`), tests `plan.test.ts`.
- API (`C:/nx/rel4-api`, repo Perrin-Nj/numerix-api): `seed/questions/<world>.json`, `seed/scene/specs.json` (generated from web by `scripts/qa/scene-specs.mjs`), `seed/scene/approved.json`, platform setting `scenes_only_worlds`.
- QA scripts (web `scripts/qa`): `scene-gate`, `semantic-check`, `scene-spoiler-check`, `scene-sheets`, `render-audit`, `bank-audit`, `regress-strict`, `regress-ui`, `sample`, `prod-smoke`, `js-weight`; live: `C:/nx/live/prod-live.mjs`.
- Constraints: memory is tight, one heavy render at a time (lock), Windows host, free models only write from exact specs.

## Constitution check

| Principle | How the plan complies |
|---|---|
| I Spec first | This spec/plan/tasks precede any code; every task cites an FR. |
| II Owner authority | Owner approves each deploy; PRs only, no merge by agents; no AI attribution lines in product commits. |
| III Child safety, tone | Tone lint on all new text (no em dash, emoji, timer words); picture matches answer. |
| IV Questions are the product | One scene per question, not a generic reuse; per-id plan. |
| V Grade-true | Chapters tagged by PFEQ grade; per-window >= 8 check. |
| VI Test before trust | Gates + Playwright three sizes + independent reviewers. |
| VII Security, perf | js-weight budget, reduced motion, audit clean. |
| VIII Safe rollout | Seed and approved list ship together, additive, rollback by reverting approved ids / setting. |

## Architecture decisions

- **D1 Freeze-first**: before any new scene work, snapshot live scene modules (`live.ts` + legacy copies). New scenes go in new files per world (`scenes/<world>-*.ts`); edits to a live file are blocked by a test that hashes frozen files.
- **D2 Per-world plan**: each new world gets `plan-<world>.ts` registered in `plan-world.ts`, mirroring `route.ts`. Per-id plan table maps question id -> archetype + params.
- **D3 Archetype library**: shared new archetypes (letter-blocks, syllable-beads, word-picture matcher, sentence-ribbon) are used by francais AND english; map-globe, instrument-stage, market-stall, habitat diorama, pattern-loom by histoires. Build the shared language archetypes once (workstream D owns, E consumes).
- **D4 Content as data**: questions are authored as seed JSON from a spec table (id, quest, skill, chapter, difficulty, grade, prompt, answer, distractors, picture key). A generator script validates progression rules and syllable/letter counts before commit.
- **D5 Sample-first**: per new archetype, 3 sample scenes reviewed and owner-approved before scaling to the batch.
- **D6 Selection for echecs/medecine**: choose candidate ids by (a) quest windows lacking approved coverage, (b) lowest known defects; take +10 percent spare.
- **D7 Gating by world**: add a world to `scenes_only_worlds` only with >= 50 approved in the same API release. Until then the world is served by existing behaviour (inactive).

## Review protocol

1. Author renders FAST matrix under the render lock; gates must pass before review.
2. Index is cut into slices of 12-17 ids; 2 reviewers per slice (3 for new archetypes and for histoires cultural content). Reviewers never author or fix their own findings.
3. Verdicts per id: approve / fix / reject, with the frame viewport cited. A fix goes back to the author, then a different reviewer rechecks.
4. Disagreement (one approve, one reject): third reviewer decides; majority rules; blocker severity from any reviewer needs explicit resolution note.
5. Special reviewers: culture reviewer (histoires, FR-007), language reviewer (francais/english, FR-008), safety reviewer (medecine FR-006).
6. Approved ids are appended to `approved.json` with reviewer ids and date (audit trail in `evidence/`).

## Release train

Weekly cadence, any world ships when its batch passes. Each release: API PR (specs.json + approved.json + seed) and web PR (scene code) -> tags -> owner approval -> deploy -> `db-content.yml` seed apply -> live regression (`prod-live.mjs`, sample, `regress-strict`). Order of arrival expected: echecs (R1), medecine (R2, R3), histoires/francais/english in tranches of 25 then 25 (R4 to R7). Rollback: revert approved ids and the `scenes_only_worlds` entry; seed additions are additive.

## Workstreams and dependencies

| WS | Scope | Depends on | Parallel with |
|---|---|---|---|
| A | chess +6 (target +8) | freeze snapshot | all |
| B | medicine +32 (target +36); review feat/3d-medecine fixes for 101 ids | freeze snapshot | all |
| C | histoires: 47 questions, archetypes, 50 scenes, culture review | content spec table, archetype samples | A, B, D, E |
| D | francais: 47 questions, language archetypes, 50 scenes | word list, archetype samples | A, B, C, E (E consumes D archetypes) |
| E | english: 47 questions, scenes | D archetypes (letter-blocks, matcher) | A, B, C |
| F | release train | batches from A to E | continuous |
| G | tests, monitoring, voice | none | continuous |

Render lock is the shared bottleneck: authors batch renders (at most 25 ids per lock acquisition), reviewers read stored frames (no re-render).

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Memory exhaustion on host while rendering | crashes, lost frames | one server, render lock `lock-acquire.sh <name> 240`, batches <= 25 ids, release lock on error |
| Render lock contention among 5 workstreams | schedule slip | a lock queue order (B, C, D, E, A), frames cached per commit hash, reviewers never re-render |
| Reviewer disagreement or reviewer fatigue | churn, late fixes | third reviewer rule, rubric checklist, slices of 12-17 ids, specific viewport evidence required |
| Reviewers approve own work | invalid approvals | author != reviewer enforced in evidence file; QA verifies |
| Cultural inaccuracy (histoires) | harm, reputational | fact list with sources, culture reviewer sign-off, owner approval before release |
| Language errors (accents, syllable counts) | teaches wrong thing | machine check plus language reviewer |
| Free-model drafts low quality | rework | exact spec tables, lint, reviewer pass; stronger model reviews |
| Freeze violation changes live scene | regressions for current players | frozen hash test, espace frame sample on each release |
| Seed/progression rules broken | empty quest window, crash | `bank-audit` window check in CI before PR |
| Approved list and seed out of sync | child sees non-approved or empty world | ship together, `scenes_only_worlds` last in release |
| Stale voice clips | audio mismatch | G regenerates the 54 stale lines, re-check on every text change |
| Bundle growth | slow first load | lazy-load per world, `js-weight.mjs` budget |
| Phone text < 11 px / overflow | unreadable | gate in `regress-ui`, reviewer rubric |

## Project structure (docs)

```
specs/003-fifty-3d-per-world/
  spec.md  plan.md  tasks.md  research.md  checklist.md
```
Evidence (frames, verdicts) is stored in `specs/003-fifty-3d-per-world/evidence/` (gitignored large frames; verdict files committed).
