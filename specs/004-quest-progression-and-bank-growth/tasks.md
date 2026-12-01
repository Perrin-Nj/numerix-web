---
description: "Task list for 004-quest-progression-and-bank-growth"
---

# Tasks: Quest Progression and Bank Growth

**Input**: spec.md, plan.md, research.md in this folder
**Rule**: agents open PRs, never merge or deploy; the owner approves (constitution II). No AI attribution lines in commits or PRs.
**Format**: `[ID] [P] [FR/SC] Role: description (needs: ids)`. `[P]` = parallel with other `[P]` tasks of the same phase. Roles: AUTH author, REV independent reviewer (never the author), QA, REL release, OWNER.
**Render lock**: every render task runs `bash C:/nx/lock-acquire.sh <name> 240`, one server, batches <= 30 ids, release on error.
**Agents (18)**: API, WEB, ADM (build); AU-esp, AU-ech, AU-med, AU-his, AU-fra, AU-eng (authors, free models from exact specs); RND (single render operator, serial); REV1, REV2, REV3 (UI/UX pool), CULT, LANG, SAFE (special reviewers); QA; REL.

## Phase 0: Decide and measure (blocks everything)

- [ ] T001 OWNER [FR-003, FR-004]: answer the 4 open questions in spec.md; approve spec and plan. **M0 spec approved**
- [ ] T002 [P] [SC-002] AUTH(API): extend `scripts/qa/bank-audit.mjs` and add a script output `evidence/bank-matrix.md`: per world, grade, quest and difficulty: seed, published, approved counts, using `approved.json`.
- [ ] T003 [P] [FR-001] AUTH(API): spike on the quests table and `contentdb.QuestRow`: choose additive columns or `track_json`; write the migration (up and down) and an `oapi` diff for the contract. Result in `research.md` D1.
- [ ] T004 [P] [FR-013] AUTH(API): golden test that records today's journey and picks for 6 sample children per flagged world with flag off (baseline for SC-005).
- [ ] T005 [P] [FR-007] AUTH(API): freeze snapshot hash test from 003 still green on the branch (live scenes unchanged).

## Phase 1: Data model, validator, planner (API agent, then WEB and ADM in parallel)

- [ ] T010 [FR-001, FR-002] API: migration and loader for `grade`, `band`, `requires`; `seed/quests.json` schema and `seed/schema` update. (needs: T003)
- [ ] T011 [FR-008] API: validator rules `quest_track_ord`, `quest_band_order`, `quest_grade_start`, `quest_requires`, `quest_min_bank`, `question_band`, `grade_floor`, `world_min_approved` with table-driven tests per code and a failing fixture per rule. (needs: T010)
- [ ] T012 [FR-003, FR-004, FR-014] API: completion query from sessions (`data.quest_id`, first-try correct), unlock and placement in `GetJourney`, state `locked_reason=previous_quest`, 422 on `StartSession` of a locked quest, `quest_id` in `sessData`. (needs: T010)
- [ ] T013 [FR-006, FR-007] API: `pickInBand` in `pickSceneOnly` and `pickCurated` for quest sessions: band filter, clamp, unseen first, re-serve oldest in band; flag off path unchanged. Includes fallback mapping for children with old progress by skill and grade. (needs: T010)
- [ ] T014 [P] [SC-003] API: simulation test: 1000 chapters per world per grade for children with mastery 0.1, 0.5, 0.9; asserts every served difficulty inside the band and unlock order. (needs: T012, T013)
- [ ] T015 [P] [FR-010] ADM: admin quest editor fields, content list approved-per-quest and band-violation badge, `quest_track` setting with schema check and audit log, support action "open quest for child". (needs: T010)
- [ ] T016 [P] [FR-011] WEB: `JourneyScreen` grade header, four stones, star bar, locked text, "done by level" ribbon, unlock animation (reduced motion safe), fr-CA and en-CA messages, stories and vitest, contract types optional. (needs: T012 contract)
- [ ] T017 [P] [SC-006] WEB: extend `bank-audit.mjs` with the FR-008 rules (same codes), run in CI. (needs: T002, T011)
- [ ] T018 [FR-001] OWNER+AUTH(API): write the 16-quest track for the three live worlds in `seed/quests.json` (espace 16, echecs 16, medecine 16), splitting multi-grade quests; names and goals fr and en, no em dash. Table in plan.md D7. (needs: T011, T001)
- [ ] T019 [SC-006] QA: review T010 to T018 on a local API plus web, Playwright at 390x844, 768x1024, 1280x800, 1920x1080 plus TV; verdict file in `evidence/`. **M1 track works locally on espace (flag on, owner can try it)**. (needs: T014 to T018)

## Phase 2: Author batches (6 authors in parallel, text and scene plans only, no render)

Each author owns one world and produces the per-id table (id, quest, grade, difficulty, skill, prompt, answer, distractors, archetype and params) for its batches. Tone lint, count checks and band check run before handoff. Free models write from the exact table; the strong model reviews the table.

- [ ] T020 [P] [FR-009] AU-esp: seed ids to approve (17): g2 +7, g3 +1, g4 +9 from unapproved seed, d4 and d5 first; plans in `scenes/espace-*.ts` new files. Batch S1 (17). (needs: T002, T018)
- [ ] T021 [P] [FR-009] AU-ech: 36 ids: g1 +6, g2 +9, g3 +8, g4 +13; write 4 new d4 to d5 questions for g2. Batches C1 (18), C2 (18). (needs: T002, T018)
- [ ] T022 [P] [FR-006] AU-med: review `feat/3d-medecine` 101 ids, rebase on main, pick the passing set, then top-up from seed to 62 new approved; write 2 new g2 d4 to d5 questions. Batches M1, M2, M3 (<= 30 each). (needs: T002, T018)
- [ ] T023 [P] [FR-007] AU-his: grow `content/histoires-50` from 56 to 80 questions (14 per grade today, +6 per grade), 16 quests with fact sources; archetypes from 003 D3. Batches H1, H2, H3 (27, 27, 26). (needs: T002, T018)
- [ ] T024 [P] [FR-008] AU-fra: grow 63 to 80 (to 20 per grade, d4 and d5 first); word-count checker on a curated list; shared language archetypes from 003 workstream D. Batches F1, F2, F3. (needs: T002, T018)
- [ ] T025 [P] [FR-008] AU-eng: grow `content/english-50` from 56 to 80; consumes the French archetypes; simple wording for French-speaking children. Batches E1, E2, E3. (needs: T002, T018, T024 archetypes)
- [ ] T026 [P] [FR-004] LANG, CULT: pre-review of new question text (accents, counts, facts, sources) before any render so reviews of frames only judge visuals. (needs: T023 to T025)
- [ ] T027 [SC-001] OWNER: approve 3 sample scenes per new archetype and the quest names list before scaling. **M2 samples approved (owner sees francais, histoires, english samples)**. (needs: T022 to T025)

## Phase 3: Render queue (RND, one batch at a time, <= 30 ids)

Queue order: C1, M1, C2, M2, F1, H1, E1, S1, M3, F2, H2, E2, F3, H3, E3. After each batch the gates run and frames are handed to reviewers.

- [ ] T030 RND [FR-012]: render C1 under the lock, run `scene-gate`, `semantic-check`, `scene-spoiler-check`, `regress-ui`; frames cached by commit hash. (needs: T021, T019)
- [ ] T031 RND: render M1. (needs: T022, T030)
- [ ] T032 RND: render C2. (needs: T031)
- [ ] T033 RND: render M2. (needs: T032)
- [ ] T034 RND: render F1. (needs: T024, T027, T033)
- [ ] T035 RND: render H1. (needs: T023, T027, T034)
- [ ] T036 RND: render E1. (needs: T025, T027, T035)
- [ ] T037 RND: render S1. (needs: T020, T036)
- [ ] T038 RND: render M3, then F2, H2, E2, F3, H3, E3 (one task per batch, same gate set). (needs: T037)

## Phase 4: Review (REV pool, runs as soon as a batch has frames; never blocks the next render)

- [ ] T040 [P] REV1+REV2 [FR-012]: review C1 and C2 slices (12 to 17 ids, 2 reviewers per id, rubric from 003), verdict file `evidence/echecs-rN.md`. (needs: T030, T032)
- [ ] T041 [P] REV2+REV3 + SAFE: review M1 to M3 and the safety pass (no medicine given to people or animals). (needs: T031, T033, T038)
- [ ] T042 [P] REV1+REV3 + LANG: review F1 to F3, E1 to E3 (language check on frames). (needs: T034, T036, T038)
- [ ] T043 [P] REV1+REV2+REV3 + CULT: review H1 to H3 (3 reviewers for new content and cultural content). (needs: T035, T038)
- [ ] T044 [P] REV3+REV1: review S1. (needs: T037)
- [ ] T045 AUTH per world: fix findings, a different reviewer rechecks, re-render touched ids inside the next batch of the same world. (needs: T040 to T044)
- [ ] T046 QA [SC-001, SC-002]: per world `bank-audit` green: >= 50 approved, 16 quests, each >= 5 approved inside band, >= 20 per grade; approved ids appended to `approved.json` with reviewer ids. **M3 per world gates, owner sees the bank matrix** (needs: T045)

## Phase 5: Release train (REL, one world per release, owner approves each deploy)

- [ ] T050 REL [FR-013]: R1 API PR (seed, quests, approved, migration) and web PR for the track and journey; flag stays empty. QA signs. **M4 track code live, flag off**. (needs: T019, T017)
- [ ] T051 REL: R2 espace: enable `quest_track.worlds=[espace]` after S1; live check with a test child through q1 to q4 of each grade. **M5 first world on the new track** (needs: T044, T046, T050)
- [ ] T052 REL: R3 echecs 80 (C1, C2) and enable echecs. (needs: T040, T046, T051)
- [ ] T053 REL: R4 medecine 80 (M1 to M3), enable medecine. (needs: T041, T046, T052)
- [ ] T054 REL: R5 francais 80 (F1 to F3), add to `scenes_only_worlds` and the track. (needs: T042, T046, T053)
- [ ] T055 REL: R6 histoires 80 after culture sign-off. (needs: T043, T046, T054)
- [ ] T056 REL: R7 english 80. **M6 all six worlds >= 80** (needs: T042, T046, T055)
- [ ] T057 QA [SC-005]: after each release `prod-live.mjs`, sample, `regress-strict`, `regress-ui`; espace frames unchanged; flag-off golden still green. (needs: each of T050 to T056)

## Phase 6: Polish

- [ ] T060 [P] AUTH(WEB): voice clips for changed lines and new locked texts; stale list empty. (needs: T016)
- [ ] T061 [P] QA [SC-004]: usability check with 5 parents or children on the track; notes in `evidence/usability.md`. (needs: T051)
- [ ] T062 [P] AUTH(ADM): runbook for the owner: how to read the bank matrix, enable or disable a world, reopen a quest for a child, add a quest; rollback steps. (needs: T015)
- [ ] T063 OWNER: sign-off of the whole feature and decision on stretch to 96 per world. **M7 done**. (needs: T056, T061)

## Dependencies and order

```
T001 -> T002..T005 [P] -> T010 -> T011,T012,T013 -> T014,T015,T016,T017 [P] -> T018 -> T019 (M1)
T018 -> T020..T026 [P, six authors] -> T027 (M2) -> T030..T038 render queue (serial, lock)
render batch -> T040..T044 review [P] -> T045 fixes -> T046 (M3) -> T050..T057 release train (M4..M6) -> T060..T063
```

Parallelism: Phase 1 splits across API, ADM, WEB after T010; Phase 2 uses six authors at once; rendering is serial (one lock) but reviews and authoring of later batches overlap with it. Max concurrent agents about 10 (6 authors, RND, 2 reviewers, QA).

## Owner-visible milestones

| M | When | What the owner sees |
|---|---|---|
| M0 | T001 | Approved spec, plan, open questions answered |
| M1 | T019 | Quest track working locally on espace, bank matrix per quest and band |
| M2 | T027 | Sample scenes for the new worlds and the quest name list |
| M3 | T046 | Per-world gate report: approved count, 16 quests, bands filled |
| M4 | T050 | Track code deployed, flag off, no change for children |
| M5 | T051 | First world on the new track in production |
| M6 | T056 | Six worlds on the track with >= 80 approved each |
| M7 | T063 | Usability results, runbook, sign-off |

## Notes

- Commit after each task or batch; plain commit messages. A render batch is never started with a failing gate from the previous batch of the same world.
- If a batch of 30 ids exceeds memory, split into 2 batches of 15; never raise the cap.
- Targets: floor 50 is a release gate; 80 is the plan; 96 is stretch after M6 (T063 decision).
