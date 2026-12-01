# Research: 004 Quest Progression and Bank Growth

Sources: `C:/nx/rel4-api` (numerix-api, origin/main ba0661d), `C:/nx/spec5-web` (numerix-web main). Read-only.

## Findings: how it works today

- **R1 Quest data** (`seed/quests.json`): `id, world, ord, skill, name, goal, grade_min, grade_max, target_count`. One quest = one curriculum skill. No `grade`, `band`, `requires` or unlock field. Two quests can share a skill (medecine has MES-G01 and STA-03a twice). Validator (`internal/seedload/validate.go`) checks id prefix, unique `ord` per world, skill exists, grades inside world; nothing about difficulty or counts.
- **R2 Unlock** (`GetJourney`, `internal/app/game_catalog.go`): node state comes from the skill graph (`PrereqsMet`, mastery >= 0.9), not from quest order. `ord` only sorts nodes. Worlds with `IsBankOnly` (histoires, francais, english once written) open every quest from the start. A quest below 8 published questions for the child's grade shows locked with reason `grade`. `StartSession` refuses a locked skill with 422.
- **R3 Planner** (`internal/engine/planner.go`, `Choose`): picks a SKILL, priority revision > consolidation > new > upkeep, grade-window aware. A chapter is 5 questions of one skill. Target difficulty `TargetDifficulty(m) = min(5, max(1, 1+int(4m+0.5)))`, mastery from BKT or `GradePrior` for unseen skills.
- **R4 Picking** (`pickCurated`, `pickSceneOnly`): filters by world, skill and grade window `[grade-1, grade]`, then ranks by closeness to target difficulty, avoiding the previous type. Scene-only worlds fall through five tiers (skill in window, skill at or below grade, any skill, any year). `bank_questions.quest_id` exists but is not used in selection. No band, so a "quest 1" child can get difficulty 4.
- **R5 Web**: `JourneyScreen.tsx` renders API node states (`available`, `locked`, `in_progress`, `mastered`, `needs_review`) on a winding path (`JourneyPath`, `JourneyNode`, `QuestCard`). No grade label, no star bar per quest, no "previous quest" reason.
- **R6 Data shape**: approved questions are concentrated at d2 to d3. Approved d4 or d5 per grade: espace 1/1/2/2, echecs 1/0/2/2 (g1..g4, d5 only 1 in echecs g4). Seed has more: d4+d5 total espace 5/5/3/9, echecs 2/3/5/12, medecine 4/3/5/11 (g1..g4). Francais has a clean 3 per (grade, difficulty) ladder (63). `content/histoires-50` and `content/english-50` hold 56 questions each (not yet on main). Approved per grade: espace 29/13/19/11, echecs 14/11/12/7.
- **R7 Constants**: `MinBankQuestions = 8`, `chapterLength = 5`, `MasteryThreshold = 0.9`, platform settings `GradeWindow`, `GradePriorBase/Step`, `scenes_only_worlds`.

## Gaps against the owner's requirements

1. No explicit quest order per grade (G1). 2. No quest-by-quest unlock (G2). 3. No difficulty band per quest and the picker can serve any difficulty (G3). 4. Session is by skill, so two quests with the same skill are indistinguishable (G4). 5. Validator does not enforce counts or progression (G5). 6. Approved bank is thin at d4 and d5 and uneven per grade (G6). 7. Journey screen does not tell the child why a quest is locked or how far they are (G7).

## Decisions

- **D1 Config over code**: track fields live in `seed/quests.json`; rule parameters live in platform setting `quest_track`. Code reads them. Rejected: hard-coded bands in Go (needs a release to tune).
- **D2 Derived progress**: quest completion = completed chapter with `quest_id` in `sessData` and >= `min_correct`. Rejected: new progress table (extra migration and sync risk); revisit if replay history queries are slow.
- **D3 Quest has one grade**: split multi-grade quests (e.g. window 1-2) into one record per grade, same skill allowed. Child's track = quests of the child's grade.
- **D4 Band is a filter, target is a clamp**: mastery decides the target inside the band; the band decides what may be served. Out-of-band is never served; fallback is oldest-seen inside the band.
- **D5 Bands**: 1-5 over 4 quests with overlap of one level so a quest never feels like a cliff; grade start means rise 1.5, 2.0, 2.5, 3.0.
- **D6 Placement over free jump**: placement only moves the child's starting quest, with "done by level" badges, replayable; q4 needs a real chapter or mastery >= 0.7.
- **D7 Batches <= 30 ids** per render lock acquisition (003 used 25); grade-aligned so a reviewer slice is 4 quests of one grade.
- **D8 Flag per world** in `quest_track.worlds`, default empty: zero change for existing children until the owner enables.

## Risks

| Risk | Mitigation |
|---|---|
| d4 and d5 scenes scarce, q4 starves | q4 floor of 5 per grade is a hard validator rule; author d4/d5 first |
| Band too tight leaves unseen pool empty | re-serve oldest inside band; `bank-audit` warns below 6 per quest |
| Child stuck at a quest | allow replay with new questions; parent can unlock in admin (FR-010) |
| Locked track discourages | star bar, kind locked text, placement for strong children |
| Medecine branch 101 ids fail review | top-up from seed, 3 spare batches |
| Memory pressure | one render lock, batches <= 30, reviewers read stored frames |
