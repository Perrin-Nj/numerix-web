# Feature Specification: Fifty Approved Real-3D Questions per World

**Feature**: `003-fifty-3d-per-world` | **Status**: Draft for owner approval | **Date**: 2026-12-01
**Branch**: `docs/spec-004-3d-50-per-world` (docs only)
**Repos**: `numerix-web` (3D engine, scene code, QA scripts), `numerix-api` (seed questions, scene specs, approved list). One PR per repo per batch.
**Follows**: `specs/001-three-worlds-premium` (three worlds, 3D review loop). Constitution principles III, IV, V, VI, VIII apply unchanged.

## Owner decision (verbatim intent)

Every world must offer at least **50 approved, independently UI/UX-reviewed, real-3D questions**. Parallelise. Spec Kit is mandatory.

## State at 2026-12-01

| World | Seed questions | Approved 3D | Needed to reach 50 |
|---|---|---|---|
| espace | 100+ | 72 | 0 (done, frozen) |
| echecs | 143 | 44 | 6 minimum |
| medecine | 138 | 18 | 32 minimum |
| histoires (Histoires d'Afrique) | 3 | 0 | 47 questions written + 50 scenes |
| francais (French language) | 3 | 0 | 47 questions written + 50 scenes |
| english (English language) | 3 | 0 | 47 questions written + 50 scenes |

Platform setting `scenes_only_worlds` is `[espace, echecs, medecine]`. A world in that list with approved ids plays only approved questions.
Total new approved 3D questions: 6 + 32 + 150 = 188 minimum (target +10 percent spare per world to absorb review rejections).

## User stories

### US1 - Chess reaches 50 (P1)
As a child I always get a reviewed 3D chess scene in every grade. **Independent test**: `echecs` approved count >= 50 and each quest window has >= 8 approved.

### US2 - Medicine reaches 50 (P1)
As a child I always get a reviewed 3D medicine scene. The 101 ids re-rendered on `feat/3d-medecine` are reviewed, then 32+ more ids approved. **Test**: `medecine` approved >= 50.

### US3 - Histoires d'Afrique world (P2)
As a child aged 6 to 11 I explore Africa (geography, animals, music, crafts, markets, stories, famous people, counting and patterns from African culture) through 50 questions, each with a real 3D scene. Content is accurate and respectful: no stereotype, no "one country" Africa, no exotic framing; countries and peoples are named precisely. **Test**: 50 published questions, 50 approved scenes, cultural review sign-off.

### US4 - French language world (P2)
As a child I learn French as a language: letters, sounds, syllables, simple words, counting syllables and letters, ordering letters, matching word to picture, simple sentences, vocabulary families, grade-true (PFEQ French language of instruction, grades 1 to 4). **Test**: 50 questions, 50 approved scenes.

### US5 - English language world (P2)
As a child I learn English as a second language: alphabet, sounds, first words, colours, numbers, family, body, animals, simple sentences, matching word to picture. Wording simple and aware of French-speaking children. **Test**: 50 questions, 50 approved scenes.

### US6 - Safe release train (P1)
Each world's batch ships as soon as it passes review, without waiting for the others, and live behaviour is verified after each deploy. **Test**: live regression green after each release.

## Functional requirements

- **FR-001** Every world in scope has >= 50 questions that are published, have an id in `seed/scene/approved.json`, and render a real 3D scene (`gl3d`) that is not a reused generic scene (constitution IV).
- **FR-002** Per world, each quest window `[grade-1, grade]` has >= 8 published approved questions (progression rule: difficulty `1+round(4*mastery)`).
- **FR-003** New questions use difficulty 1..5, grades 1..4, one skill per chapter of 5 consecutive questions, and match the seed schema (`seed/questions/<world>.json`).
- **FR-004** Questions are clear for ages 6 to 11, warm, no timers, hurry words, em dashes or emoji (constitution III).
- **FR-005** Picture, story and answer agree. The scene never reveals the answer before the reveal step. `scene-spoiler-check` and `semantic-check` pass.
- **FR-006** Medicine: no medicine given to people or animals in any scene or text.
- **FR-007** Histoires: every fact (geography, names, dates, animals, instruments, foods) is sourced in the question notes and reviewed by a culture-aware reviewer. Respectful, diverse representation: at least 12 countries across the 50 questions, all five African regions.
- **FR-008** French and English: language content verified by a language reviewer (spelling, accents, syllable counts, plural, gender). Syllable and letter counts are machine-checked by a script against a curated word list.
- **FR-009** New scene archetypes are added to the `gl3d` engine where existing ones cannot express the question (letters, syllable beads, word cards, map, instruments, market, African animals, speech bubble). Each has a per-id plan and a unit test in `plan.test.ts`.
- **FR-010** Live scenes are frozen: `live.ts` and the legacy copies never change for ids already approved in production. Fixes ship as a new versioned scene plus a changelog entry.
- **FR-011** Each scene is reviewed by 2 to 3 independent UI/UX reviewers (never the author) on frames from the real production seed at 390x844, 1024x768, 1920x1080. Space first, readable text, phone text >= 11 px.
- **FR-012** A world is added to `scenes_only_worlds` only once it has >= 50 approved ids, in the same release as the approved list.
- **FR-013** Voice clips are regenerated for changed lines (54 lines currently stale) before release.
- **FR-014** Release is backward compatible and reversible, with a rollback note (constitution VIII). The owner approves each production deploy.

## Success criteria

- **SC-001** `approved.json` has >= 50 ids per world for all six worlds, verified by `scripts/qa/bank-audit.mjs` (extended).
- **SC-002** Per world, per quest window, >= 8 approved ids.
- **SC-003** Gates green on every batch: `scene-gate`, `semantic-check`, `scene-spoiler-check`, alignment, `regress-strict`, `regress-ui`.
- **SC-004** Zero blocker findings open at release; reviewer disagreement resolved by a third reviewer (see plan).
- **SC-005** After each deploy, `prod-live.mjs` and the sample pass on production; the 72 espace scenes are unchanged (frame comparison on a sample).
- **SC-006** 60 fps on a mid phone, bundle growth per world within budget (`js-weight.mjs`), reduced motion respected.

## Out of scope

New worlds beyond the six, admin redesign, payments, changes to already approved scenes other than reviewed fixes shipped as new versions.

## Assumptions

- The 3D engine, render lock and review loop of spec 001 are reused as is.
- The owner approves production deploys and the cultural content of histoires before release.
- Free OpenRouter models may draft questions from exact specs; a stronger model plans and reviews.

## Open questions for the owner

1. Histoires: topics to include or avoid? A named cultural advisor?
2. French and English: Quebec French vocabulary and spelling examples preferred? Accent for English audio?
3. Voice clips for every language question at launch, or text only first?
