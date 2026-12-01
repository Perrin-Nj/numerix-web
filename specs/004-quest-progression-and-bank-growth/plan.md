# Implementation Plan: Quest Progression and Bank Growth

**Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md) | **Tasks**: [tasks.md](tasks.md) | **Checklist**: [checklist.md](checklist.md)

## Summary

Make each grade a four-quest track with rising difficulty bands, unlock quest by quest, place strong children at the right quest, and grow each of six worlds to 16 quests and 80+ approved 3D questions. Config-first: track data in `seed/quests.json`, rule values in platform setting `quest_track`; small code changes in the API picker, journey and validator, plus the journey screen and QA scripts in web.

## Technical context

- API (`C:/nx/rel4-api` base, Go, SQLite, sqlc/oapi-codegen): `seed/quests.json`, `internal/seedload/validate.go`, `internal/engine/planner.go`, `internal/app/game_catalog.go` (`GetJourney`), `game_session.go` (`StartSession`, `sessData`), `scene_only.go` (`pickSceneOnly`), `content_play.go` (`pickCurated`), `internal/contentdb/pick.go` (`TargetDifficulty`, `RankGrade*`), `internal/adminapi/{content,appconfig}.go`, OpenAPI contract.
- Web (`numerix-web`): `src/features/play/JourneyScreen.tsx`, `src/game/{journey-path,journey-node,quest-card}`, `scripts/qa/bank-audit.mjs`, scene engine `src/game/scene-stage/gl3d`.
- Constraints: one render at a time (shared lock `C:/nx/lock-acquire.sh`), memory tight, batches <= 30 ids, free models write from exact specs, strong model plans and reviews, Windows host.

## Constitution check

| Principle | Compliance |
|---|---|
| I Spec first | spec, plan, tasks, analyze precede code; tasks cite FR ids |
| II Owner authority | PRs only, owner approves each deploy; no AI attribution in commits or PRs |
| III Child safety, tone | locked text warm; no timers or hurry words; tone lint on new questions |
| IV Questions are the product | every quest question has its own 3D scene, no generic reuse |
| V Grade-true | quest has one grade; bands per grade; `question_band` rule |
| VI Test before trust | Go and vitest tests, 1000-chapter simulation, Playwright 4 sizes, independent QA |
| VII Security, perf, a11y | no new endpoint auth surface; keyboard and reduced motion on track |
| VIII Safe rollout | additive migration, flag per world, golden test flag-off equals today |

## Design

### D1 Data (config)

`seed/quests.json` quest record adds: `"grade": 2, "band": [1,3], "requires": "espace.decompte"` (requires optional). Existing multi-grade quests split into one record per grade (same skill allowed). Platform setting `quest_track`:

```json
{"worlds": [], "min_correct": 3, "placement_mastery": 0.7,
 "bands": {"1": [[1,2],[2,3],[3,4],[4,5]], "2": [[1,3],[2,3],[3,4],[4,5]],
           "3": [[2,3],[2,4],[3,4],[4,5]], "4": [[2,4],[3,4],[3,5],[4,5]]}}
```

Seed bands are authoritative; the setting `bands` is the default the admin editor proposes and the validator compares. DB: additive nullable columns (or one `track_json`) on the quests table, migration with down step (spike T012 decides from the existing `QuestRow` shape).

### D2 Unlock and placement (API, `GetJourney`)

For a child in a flagged world: nodes = quests of the child's grade ordered by `ord`, then earlier grades collapsed (replay). State per quest: `mastered` (done: chapter >= `min_correct` (3)), `in_progress`, `available` (previous done or placed), `locked` with `locked_reason = previous_quest`. Placement (first visit to the grade, stored as derived value from mastery, recomputed each call): quests with `band_hi <= 1+round(4*mastery)` and not q4 count as `done_by_level`. Completion query reads completed sessions with `data.quest_id` and first-try correct count. `StartSession(quest_id)` refuses a locked quest with 422 `previous_quest`.

### D3 Picker (API)

New function `pickInBand(quest, child)` used by `pickSceneOnly` and `pickCurated` when `quest_id` is set and the world is flagged:
1. candidates: `quest_id = q`, `grade = quest.grade`, `lo <= difficulty <= hi`, scene-only worlds also approved;
2. unseen first, rank by `|difficulty - clamp(target, lo, hi)|`, avoid previous type, stable tie-break (existing `RankGradeStrict`);
3. none unseen: oldest served inside the band (re-serve); none at all: 409 `no_question_available` plus validator guarantee that this cannot happen (>= 5 per quest).
The five-tier fallback is bypassed for quest sessions only. Flag off: code path unchanged.

### D4 Seed validator

Rules FR-008 added to `internal/seedload/validate.go` with table-driven tests per code. `scripts/qa/bank-audit.mjs` (web) gains the same checks plus approved counts per quest from `seed/scene/approved.json` and a per-world table output; CI runs both before PR.

### D5 Admin and config impact

Quest editor: grade, band, requires fields with inline validation; content list: approved per quest, band-violation badge; `appconfig`: `quest_track` read/write with schema check (bands monotonic) and audit log; parent view in admin can open a quest for a child (support case). Config is the only knob for rollout: add a world to `quest_track.worlds` after its seed passes.

### D6 Web journey

`JourneyScreen` shows a grade header and four stones (`JourneyPath` already winds; fix to a straight 4-step layout per grade on phone), a 5-segment star bar per quest from `quest.stars`, locked text from `previous_quest`, a "done by level" ribbon, unlock animation (respects reduced motion). Messages added to `messages.fr-CA.json` and `messages.en-CA.json`. Contract field additions are optional and backward compatible.

### D7 Bank growth plan per world

Target is 16 quests per world (4 per grade), >= 5 approved per quest inside the band, >= 20 per grade, world 80 or more. Quests with the same skill across grades are allowed.

| World | Quests today to target | New quest records | Approved now to target | New scenes | New questions to write | Render batches (<= 30) |
|---|---|---|---|---|---|---|
| espace | 11 to 16 | 5 (split) | 72 to 89 | 17 (g2 +7, g3 +1, g4 +9) | 0 (seed has 28 g2, 24 g4 unapproved) | 1 (17) |
| echecs | 9 to 16 | 7 | 44 to 80 | 36 (g1 +6, g2 +9, g3 +8, g4 +13) | 4 (g2 d4 to d5) | 2 (18, 18) |
| medecine | 13 to 16 | 3 | 18 to 80 | 62: review the 101 re-rendered ids first (about 75 expected to pass), top up from seed | 2 (g2 d4 to d5) | 3 (<= 30 each, fixes and top-ups) |
| histoires | 2 to 16 | 14 | 0 to 80 | 80 | 24 (56 on branch, 14 per grade, add 6 per grade) | 3 (27, 27, 26) |
| francais | 2 to 16 | 14 | 0 to 80 | 80 | 17 (63 on main, add to 20 per grade) | 3 (27, 27, 26) |
| english | 2 to 16 | 14 | 0 to 80 | 80 | 24 | 3 (27, 27, 26) |
| Total | 39 to 96 | 57 | 134 to 489 | 355 | 71 | 15 |

Ranges assume the 101 medecine ids and 56-question branches hold; `T002` re-measures per quest and per band before authoring. Each quest needs >= 5 approved inside its band; q4 (d4 to d5) is the scarce band and is authored first in every world.

### D8 Scene pipeline per quest

Per batch (grade-aligned, <= 30 ids, 4 to 6 quests):
1. Author: question text (histoires, francais, english) or scene plans (per id archetype and params) from exact spec tables; tone lint and count checks.
2. Render: `bash C:/nx/lock-acquire.sh <name> 240`, one server, FAST matrix (390x844, 1024x768, 1920x1080), release lock on error; frames cached by commit hash.
3. Gates: `scene-gate`, `semantic-check`, `scene-spoiler-check`, `bank-audit` (band and count), `regress-ui`.
4. Review: 2 independent reviewers per slice (3 for new archetypes and for culture, language or safety content); the author never reviews; third reviewer on disagreement.
5. Fix loop: author fixes, a different reviewer rechecks, re-render only the touched ids inside a later batch.
6. Release train: API PR (seed, quests, approved) and web PR (scenes) with `quest_track.worlds` change last; owner approves deploy; seed apply; `prod-live.mjs`, sample, `regress-strict`.

Release order (render lock queue): echecs C1, medecine M1, echecs C2, medecine M2, francais F1, histoires H1, english E1, espace S1, then M3 and the F2/H2/E2/F3/H3/E3 pairs. A world is switched to the new track once its 16 quests pass `quest_min_bank`.

## Risks

| Risk | Mitigation |
|---|---|
| Band excludes all unseen questions | validator >= 5 per quest; re-serve oldest in band; audit warns below 6 |
| Wrong child level placed | placement only marks "done by level", q4 needs real proof, replay allowed, admin can reopen |
| Contract change breaks older web | new fields optional; web tolerant to missing fields; flag default empty |
| Quest split changes ids used by saved progress | new ids for split records only; old `quest.id` kept for the lowest grade; progress derived from sessions by skill+grade as fallback (T013) |
| Render memory and lock contention | queue order above, batches <= 30, reviewers read frames only |
| Free-model drafts weak | exact spec tables, lint, independent review by stronger model |
| Cultural or language errors | culture and language reviewers sign off, machine count checks |

## Project structure (docs)

```
specs/004-quest-progression-and-bank-growth/
  spec.md  plan.md  tasks.md  research.md  checklist.md
```
Evidence (verdicts, simulation output) goes to `specs/004-quest-progression-and-bank-growth/evidence/` (large frames gitignored).
