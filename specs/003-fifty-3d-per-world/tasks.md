---
description: "Task list for 003-fifty-3d-per-world"
---

# Tasks: Fifty Approved Real-3D Questions per World

**Input**: spec.md, plan.md, research.md in this folder
**Rule**: agents open PRs, never merge or deploy; the owner approves (constitution II). No AI attribution lines in product commits.
**Format**: `[ID] [P] [WS] [FR/SC] Description (needs: ids)`. [P] = parallel. Roles: AUTH author, REV independent reviewer (never the author), QA, OWNER.
**Render lock**: every render task runs `bash C:/nx/lock-acquire.sh <name> 240`, one server, batches <= 25 ids.

## Phase 0: Foundations (all workstreams wait for T001-T004)

- [ ] T001 [G] [FR-010] AUTH: freeze snapshot, a test that hashes `live.ts` and legacy scene copies; fails on change.
- [ ] T002 [G] [SC-001, SC-002] AUTH: extend `scripts/qa/bank-audit.mjs` to report per world: approved count, per quest window `[grade-1,grade]` count, chapter skill uniformity, difficulty range.
- [ ] T003 [G] [FR-004] AUTH: tone lint for new seed text (no em dash, emoji, timer or hurry words) and syllable/letter count checker with curated word list.
- [ ] T004 [OWNER] Answer the open questions in spec.md and approve spec/plan.
- [ ] T005 [P] [G] [FR-013] AUTH: regenerate voice clips for the 54 stale lines; script that flags stale clips on text change.
- [ ] T006 [P] [G] [SC-005] AUTH: baseline `prod-live.mjs` + sample + espace frame sample (reference frames for the 72 espace ids).

## Workstream A: chess +6 (target +8)

- [ ] T010 [A] [FR-001, FR-002] AUTH: list echecs ids with seed but no approved scene, grouped by quest window; pick 8 (cover windows below 8). (needs: T002)
- [ ] T011 [A] [FR-001] AUTH: author per-id plans and scenes for the 8 ids in new files (no edits to frozen). (needs: T010, T001)
- [ ] T012 [A] [FR-011] AUTH: render FAST matrix, run gates. (needs: T011)
- [ ] T013 [A] [FR-011] REV x2: review 8 ids on frames; verdicts in `evidence/echecs-r1.md`. (needs: T012)
- [ ] T014 [A] AUTH: fix findings, re-render, recheck by a different reviewer. (needs: T013)
- [ ] T015 [A] [F] AUTH: API PR (specs.json + approved.json) + web PR. (needs: T014)

## Workstream B: medicine +32 (target +36)

- [ ] T020 [B] [FR-001] AUTH: review the `feat/3d-medecine` branch fixes (101 re-rendered ids): merge candidate into a work branch after rebase on current main; check frozen files untouched. (needs: T001)
- [ ] T021 [B] [FR-011] AUTH: render FAST matrix of the 101 ids in 4 lock batches (<= 25 ids), run gates. (needs: T020)
- [ ] T022 [B] [FR-006, FR-011] REV x3 slices (3 reviewers x ~34 ids, each id seen by 2 reviewers) plus SAFETY reviewer pass on all (no medicine given to people or animals). (needs: T021)
- [ ] T023 [B] AUTH: fix findings; re-review fixed ids with a different reviewer. (needs: T022)
- [ ] T024 [B] [FR-002] AUTH: pick >= 36 approved ids covering every quest window with >= 8; drop to the passing set. (needs: T023, T002)
- [ ] T025 [B] [F] AUTH: split into two release batches: R2 (first 25 approved incl. all 18 existing) and R3 (rest to >= 50). (needs: T024)

## Workstream C: histoires (Histoires d'Afrique)

- [ ] T030 [C] [FR-003, FR-007] AUTH: content spec table: 10 chapters x 5 (skill, grade, difficulty, fact sources, country, picture key); at least 12 countries, all 5 regions. (needs: T004)
- [ ] T031 [C] [FR-007] CULTURE REV: review the table before any writing; owner sees it. (needs: T030)
- [ ] T032 [C] [FR-003, FR-004] AUTH: write 47 questions into `seed/questions/histoires.json` (keep the 3 existing); run T002/T003 checks. (needs: T031)
- [ ] T033 [P] [C] [FR-009] AUTH: archetypes with 3 samples each: map-globe, instrument-stage, market-stall. (needs: T030)
- [ ] T034 [P] [C] [FR-009] AUTH: archetypes with 3 samples each: habitat diorama, pattern-loom, story-stage (folk tale). (needs: T030)
- [ ] T035 [C] [FR-011] REV x2 + OWNER: review the 18 samples; owner approves before scaling (D5). (needs: T033, T034)
- [ ] T036 [C] [FR-001] AUTH: per-id plans (`plan-histoires.ts`), `route.ts`, scenes for all 50 in 2 tranches of 25; unit tests in `plan.test.ts`. (needs: T032, T035)
- [ ] T037 [C] [FR-011] AUTH: render FAST matrix per tranche; gates (`scene-gate`, `semantic-check`, spoiler, alignment). (needs: T036)
- [ ] T038 [C] [FR-007, FR-011] REV x3 slices + CULTURE REV pass per tranche. (needs: T037)
- [ ] T039 [C] AUTH: fixes and rechecks; produce `approved` list >= 50 (+ spare). (needs: T038)
- [ ] T03A [C] [F] AUTH: release batch H1 (tranche 1, world stays inactive) and H2 (tranche 2 + `scenes_only_worlds`). (needs: T039)

## Workstream D: francais (French language)

- [ ] T040 [D] [FR-003, FR-008] AUTH: content table: 10 chapters (letters, syllables, words to picture, plural, order letters, rhymes, sentence order, un/une, verb, vocabulary families), grade 1..4 spread, curated word list with syllables. (needs: T004, T003)
- [ ] T041 [D] [FR-008] LANG REV: review table and word list. (needs: T040)
- [ ] T042 [D] [FR-003] AUTH: write 47 questions into `seed/questions/francais.json`, run checks. (needs: T041)
- [ ] T043 [D] [FR-009] AUTH: shared language archetypes with 3 samples each: letter-blocks, syllable-beads, word-picture matcher, sentence-ribbon. Publish API for E. (needs: T040)
- [ ] T044 [D] [FR-011] REV x2 + OWNER: review the 12 samples; owner approves before scaling. (needs: T043)
- [ ] T045 [D] [FR-001] AUTH: per-id plans (`plan-francais.ts`), scenes for 50 in 2 tranches, tests. (needs: T042, T044)
- [ ] T046 [D] [FR-011] AUTH: render FAST matrix per tranche; gates. (needs: T045)
- [ ] T047 [D] [FR-008, FR-011] REV x3 slices + LANG REV pass per tranche. (needs: T046)
- [ ] T048 [D] AUTH: fixes, rechecks, approved list >= 50. (needs: T047)
- [ ] T049 [D] [F] AUTH: release batches F1 and F2. (needs: T048)

## Workstream E: english (English language)

- [ ] T050 [E] [FR-003, FR-008] AUTH: content table: 10 chapters, curated word list, FR-speaker pitfalls noted. (needs: T004, T003)
- [ ] T051 [E] [FR-008] LANG REV: review table. (needs: T050)
- [ ] T052 [E] AUTH: write 47 questions into `seed/questions/english.json`, run checks. (needs: T051)
- [ ] T053 [E] [FR-009] AUTH: english-only archetypes with 3 samples: speech-bubble pair, picture-dictionary shelf; reuse D archetypes. (needs: T043 samples)
- [ ] T054 [E] [FR-011] REV x2 + OWNER: review samples. (needs: T053)
- [ ] T055 [E] [FR-001] AUTH: per-id plans (`plan-english.ts`), scenes for 50 in 2 tranches, tests. (needs: T052, T054)
- [ ] T056 [E] [FR-011] AUTH: render FAST matrix per tranche; gates. (needs: T055)
- [ ] T057 [E] [FR-008, FR-011] REV x3 slices + LANG REV pass per tranche. (needs: T056)
- [ ] T058 [E] AUTH: fixes, rechecks, approved list >= 50. (needs: T057)
- [ ] T059 [E] [F] AUTH: release batches E1 and E2. (needs: T058)

## Workstream F: release train (weekly, per world as soon as ready)

- [ ] T060 [F] [FR-012, FR-014] Release R1 echecs: API PR + web PR -> tags -> OWNER approves deploy -> `db-content.yml` seed apply -> T070. (needs: T015)
- [ ] T061 [F] Release R2 medecine (first 25 approved) then R3 (>= 50). (needs: T025)
- [ ] T062 [F] Releases H1, H2 histoires. (needs: T03A)
- [ ] T063 [F] Releases F1, F2 francais. (needs: T049)
- [ ] T064 [F] Releases E1, E2 english. (needs: T059)
- [ ] T065 [F] Rule per release: seed and approved list in the same API release; `scenes_only_worlds` entry added last; rollback note written. (needs: each release)

## Workstream G: test and monitoring (continuous)

- [ ] T070 [G] [SC-005] After each deploy: `C:/nx/live/prod-live.mjs`, sample, `regress-strict`, `regress-ui`; compare 72 espace reference frames (T006). Failure triggers rollback note.
- [ ] T071 [G] [SC-003] CI job: `bank-audit` (T002) + frozen-hash test (T001) + gates on every PR.
- [ ] T072 [G] [SC-006] `js-weight.mjs` and `play-perf` per new world; lazy-load check.
- [ ] T073 [G] [FR-013] Voice clips re-check after each text change; stale list must be empty at release.
- [ ] T074 [G] Final acceptance run: all six worlds >= 50 approved, per-window >= 8, suite green, live checks pass, checklist.md complete. (needs: all releases)

## Order and parallelism

1. T001-T006 foundations (days 1-2). T004 owner answers gate C, D, E content.
2. Immediately parallel: A, B (review work, no authoring), C, D, E content tables and archetype samples.
3. Sample approval gate (T035, T044, T054) before bulk scene authoring.
4. Releases flow per world: R1 echecs first (smallest), R2/R3 medecine, then H, F, E tranches.
5. G runs after every release.

## Agent estimate (parallel peak)

- AUTH: A 1, B 1, C 3 (content + 2 archetype pairs), D 2, E 2 = 9.
- REV: pool of 8 independent reviewers rotating over slices (never on own work) + 3 specialists (culture, language, safety) = 11.
- F release 1, G test/monitor 1, QA sign-off 1 = 3.
- Total roughly 23 agents over the programme, about 12 concurrent at peak (render lock limits concurrent renders to 1).
