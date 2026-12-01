# Feature Specification: Quest Progression and Bank Growth

**Feature**: `004-quest-progression-and-bank-growth` | **Status**: Draft for owner approval | **Date**: 2026-12-01
**Branch**: `docs/spec-004-quest-progression` (docs only)
**Repos**: `numerix-api` (seed, planner, journey, validator, admin), `numerix-web` (journey screen, QA scripts, scenes). One PR per repo per batch.
**Follows**: `specs/003-fifty-3d-per-world` (>= 50 approved 3D per world). Constitution III, IV, V, VI, VIII apply unchanged. This spec adds per-quest and per-grade floors on top of the 003 window floor (>= 8), which stays satisfied.

## Owner decision (verbatim intent)

1. Six worlds (espace, echecs, medecine, histoires, francais, english) each reach AT LEAST 50 approved real-3D questions and as many more as possible.
2. Difficulty is by GRADE. Inside a grade questions get harder QUEST BY QUEST. Quests UNLOCK in order: finishing quest N unlocks quest N+1. Difficulty ramps 1 to 5 across the quests of a grade; grade g+1 starts easier than the end of g but above the start of g. The track is clear for kids and depends on the child's level.

## State at 2026-12-01 (measured, see research.md)

| World | Quests | Seed questions | Approved 3D | Note |
|---|---|---|---|---|
| espace | 11 | 137 | 72 | approved only d1 to d4, 6 at d4 |
| echecs | 9 | 143 | 44 | 1 approved at d5 |
| medecine | 13 | 138 | 18 live | 101 re-rendered ids await review on `feat/3d-medecine` |
| histoires | 2 | 3 on main, 56 on `content/histoires-50` | 0 | 0 scenes |
| francais | 2 | 63 | 0 | 3 per (grade, difficulty) ladder, 0 scenes |
| english | 2 | 3 on main, 56 on `content/english-50` | 0 | 0 scenes |

Today a quest is one curriculum skill, `ord` is display order only, nothing unlocks quest by quest, and the scene picker ignores the quest and its difficulty (research.md R1 to R4).

## User stories

### US1 - A clear track per grade (P1)
As a child I see 4 quests for my grade in a line. Quest 1 is open, the others are locked with a short reason. When I finish a quest the next one opens with a small celebration. **Test**: new child in grade 2 sees q1 open and q2 to q4 locked; finishing q1 with >= 3 of 5 opens q2.

### US2 - Harder step by step (P1)
As a child each quest feels a little harder than the one before, and a new grade starts gentler than the end of the last one. **Test**: served difficulty per quest stays inside its band over 1000 simulated chapters.

### US3 - Right start for my level (P1)
As a child who is already strong I do not redo easy quests. **Test**: a child with mastery >= 0.7 enters at the matching quest; earlier quests show "done by level" and stay replayable.

### US4 - Every world is full (P1)
Each world has 16 quests (4 per grade), every quest has >= 5 approved 3D questions, every world >= 50 approved with a target of 80 or more. **Test**: seed validator and `bank-audit` pass.

### US5 - Safe, owner-controlled rollout (P1)
The track turns on per world by a platform setting and turns off without data loss. Existing children keep their progress. **Test**: flag off equals today's behaviour (golden test).

## Functional requirements

- **FR-001 Track fields**: a quest record gains `grade` (1..4, single), `band` `[lo,hi]` (difficulty 1..5) and optional `requires` (quest id, default: previous `ord` of the same world and grade). Config-first: stored in `seed/quests.json`.
- **FR-002 Order**: per (world, grade) the quests have contiguous `ord` 1..4, shown in that order on the journey.
- **FR-003 Unlock rule**: quest N+1 opens when quest N has one completed chapter (5 questions) with >= `min_correct` first-try correct (default 3 of 5). Parameters live in platform setting `quest_track` (`worlds`, `min_correct`, `placement_mastery`, `bands`). Replays serve unseen questions first.
- **FR-004 Placement**: on first entry to a grade, quests whose band top is <= the child's target difficulty `1+round(4*mastery)` (mastery from BKT, else the grade prior) open as "done by level"; the first quest above that is current. q4 of the child's own grade is never skipped without a completed chapter or mastery >= `placement_mastery` (default 0.7).
- **FR-005 Bands** (lo-hi): g1 1-2, 2-3, 3-4, 4-5; g2 1-3, 2-3, 3-4, 4-5; g3 2-3, 2-4, 3-4, 4-5; g4 2-4, 3-4, 3-5, 4-5. Inside a grade lo and hi never decrease and the band mean strictly rises. Grade start means are 1.5, 2.0, 2.5, 3.0: each is above the previous start and below the previous end (4.5).
- **FR-006 Planner**: a session on a quest serves only questions with `quest == id`, `grade == quest.grade` and difficulty inside the band. Target `1+round(4*mastery)` clamped to the band; unseen first; when all are seen re-serve the oldest inside the band; never outside the band (a short chapter beats a wrong-level one).
- **FR-007 Session by quest**: `StartSession` accepts optional `quest_id`. Journey nodes carry `quest.id`, `quest.grade`, `state`, and `locked_reason = previous_quest`. Two quests may share a skill.
- **FR-008 Seed validator** (new issue codes; errors fail the seed): `quest_track_ord`, `quest_band_order`, `quest_grade_start`, `quest_requires`, `quest_min_bank` (>= 5 published inside the band), `question_band` (question grade and difficulty inside its quest band), `grade_floor` (>= 8 per grade window, warning below 20), `world_min_approved` (>= 50, from `approved.json`).
- **FR-009 Bank growth**: quest counts and approved counts per world follow the table in plan.md. Hard floor 50, target 80, stretch 96 (6 per quest).
- **FR-010 Admin**: the quest editor shows grade, band, requires. The content list shows approved per quest and flags band violations. `quest_track` is editable with a preview of one child's track. Changes are audit-logged.
- **FR-011 Child clarity**: the journey shows the grade, four stepping stones, a star bar per quest (correct of 5) and a plain locked reason ("Finish the Launch sheet first"). Reduced-motion safe, keyboard and screen-reader labels, fr-CA and en-CA text, no timers or hurry words.
- **FR-012 Scene pipeline**: every quest ships as approved 3D sets: author batch, render under the shared lock in batches <= 30 ids, gates, 2 to 3 independent reviewers, release train. The 003 protocol and FR-010 to FR-013 of 003 apply.
- **FR-013 Rollout**: additive migration, flag per world (`quest_track.worlds`, default empty). Rollback is clearing the list. Session history and mastery are untouched.
- **FR-014 Progress source**: completion is derived from completed chapters with `quest_id` in session data. No second progress table in v1.

## Success criteria

- **SC-001** 6 worlds >= 50 approved 3D, target 80 (espace 89, echecs 80, medecine 80, histoires 80, francais 80, english 80).
- **SC-002** 96 quests (16 per world), each >= 5 approved inside its band, 4 per grade per world.
- **SC-003** 0 band violations and 0 out-of-band serves in a 1000-chapter simulation per world.
- **SC-004** Five parents or children read the track without help (usability check), each step visibly harder.
- **SC-005** Flag off equals current behaviour in golden tests; `prod-live.mjs` green.
- **SC-006** Validator, `bank-audit`, Go tests, vitest and Playwright (phone, tablet, desktop, TV) green.

## Out of scope

Rewriting frozen live scenes; curriculum skill graph changes; the other 20 worlds (flag off, today's rules); adaptive step sizes beyond the bands.

## Decisions (owner, delegated)

1. The next quest opens when the previous quest has one completed chapter with at least 3 of 5 first-try correct (`min_correct = 3`, set in `quest_track`).
2. Placement is on: strong children skip ahead by mastery. Skipped quests show "done by level" and stay replayable.
3. The track of grade g+1 opens by the child's saved grade only. A parent or admin can change the grade.
4. Target is 80 approved per world (stretch to 96 later). 50 is the hard floor for enabling a world.
