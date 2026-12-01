# Acceptance Checklist: 004-quest-progression-and-bank-growth

**Feature**: [spec.md](spec.md) | Mark `[x]` only with evidence linked in `evidence/`.

## Per world (espace, echecs, medecine, histoires, francais, english)

- [ ] CHK001 16 quests, 4 per grade, `ord` 1..4 contiguous (FR-002, SC-002)
- [ ] CHK002 Each quest has >= 5 approved 3D questions inside its band and grade (FR-008, FR-009)
- [ ] CHK003 World has >= 50 approved, target 80 (SC-001)
- [ ] CHK004 Each grade has >= 20 approved at target, >= 8 hard floor (FR-008)
- [ ] CHK005 Bands monotonic inside a grade; grade start means 1.5, 2.0, 2.5, 3.0 (FR-005)
- [ ] CHK006 d4 and d5 questions exist for q4 of every grade (>= 5 each)
- [ ] CHK007 Review: 2 independent reviewers per id, author never reviewer; special reviewers where required (003 FR-011)
- [ ] CHK008 Gates green: scene-gate, semantic-check, spoiler, regress-ui; frames at 390x844, 1024x768, 1920x1080

## Rules and behaviour

- [ ] CHK010 q2 locked until q1 done with >= `min_correct`; 422 `previous_quest` on forced start (FR-003, FR-007)
- [ ] CHK011 Placement opens "done by level" quests only below the child's target; q4 never skipped without proof (FR-004)
- [ ] CHK012 1000-chapter simulation: 0 out-of-band serves, unseen first (FR-006, SC-003)
- [ ] CHK013 Flag off equals today's behaviour (golden test) (FR-013, SC-005)
- [ ] CHK014 Validator: a failing fixture exists for each new rule code (FR-008)
- [ ] CHK015 Admin quest editor, band badge, `quest_track` editing audit-logged (FR-010)

## Kids and tone

- [ ] CHK020 Journey readable by 5 users without help; locked text warm, no timer or hurry words (FR-011, SC-004)
- [ ] CHK021 fr-CA and en-CA messages complete; reduced motion; keyboard and screen reader labels
- [ ] CHK022 Tone lint clean; no em dash or emoji in kid text

## Release

- [ ] CHK030 Frozen-hash test green; espace frames unchanged (003 FR-010)
- [ ] CHK031 Migration additive with down step; rollback note (FR-013)
- [ ] CHK032 Owner approved each deploy; `prod-live.mjs`, sample, `regress-strict` green after each (SC-005, SC-006)

---

## Analyze report (speckit-analyze procedure, read-only, 2026-12-01)

Method: followed `.claude/skills/speckit-analyze` (prerequisite script, requirement and task inventories, constitution check) against spec.md, plan.md, tasks.md here and specs/003.

### Coverage

| Requirement | Task ids | Status |
|---|---|---|
| FR-001 | T003, T010, T018 | covered |
| FR-002 | T010, T018 | covered |
| FR-003 | T012, T016 | covered |
| FR-004 | T012, T026 | covered |
| FR-005 | T011, T017, T018 | covered |
| FR-006 | T013, T014 | covered |
| FR-007 | T012, T013 | covered |
| FR-008 | T011, T017 | covered |
| FR-009 | T020 to T025, T046 | covered |
| FR-010 | T015, T062 | covered |
| FR-011 | T016, T061 | covered |
| FR-012 | T030 to T046 | covered |
| FR-013 | T004, T050 | covered |
| FR-014 | T012 | covered |
| SC-001 to SC-006 | T046, T014, T061, T057, T019 | covered |

### Findings vs specs/003

| ID | Severity | Finding | Resolution |
|---|---|---|---|
| A1 | Medium | 003 batch cap is 25 ids per lock; 004 uses <= 30 (owner request) | 004 supersedes for renders; 003 tasks that are still open adopt 30. Noted in research D7 |
| A2 | Medium | 003 per-window floor is >= 8 (FR-002); 004 adds >= 5 per quest and >= 20 per grade at target | Compatible: 20 per grade implies >= 8 per window. Keep both rules in validator (`grade_floor`) |
| A3 | Medium | 003 plans histoires, francais, english at 50; 004 targets 80 and 56-question branches already exist | 004 growth counts are deltas on top of 003 deliverables; 003 floors remain release gates |
| A4 | Low | 003 workstreams (A to G) and 004 phases overlap for chess, medicine, new worlds | 004 T020 to T025 reuse the 003 author and reviewer roles; no duplicate tasks, 003 T010 to T025 are superseded by T021, T022 where not yet done |
| A5 | Low | 003 frozen-scene rule (FR-010) vs splitting quests that reference live ids | Splitting changes quest records only, never scene files; T005 keeps the hash test; ids of approved questions unchanged |
| A6 | Medium | Seed rule `quest_min_bank` (>= 5) is lower than runtime `MinBankQuestions = 8` for non-flagged paths | Flagged worlds use the quest rule; unflagged worlds keep 8. Called out in FR-008 and T013 |
| A7 | Low | Medecine `approved.json` in the reference checkout lists 0 medicine ids while 18 are live | T002 re-measures from main and prod; counts in plan.md D7 are labelled as assumptions |
| A8 | Low | Branch counts for histoires and english (56) are not on main | T023, T025 start by merging or rebasing those branches; table re-measured in T002 |
| A9 | Info | Constitution III (no timers, hurry words) applies to the locked text; covered in CHK020 and CHK022 | none |
| A10 | Info | Open question 3 (grade g+1 unlock) affects FR-004 only for upward moves | default: saved grade decides; revisit after T001 |

Constitution check: no conflicts (I spec first, II owner authority, VIII safe rollout all met by T001, T050, T004). No CRITICAL findings. Unmapped tasks: none; tasks without a requirement: T001, T005, T057, T060 to T063 (governance and polish).
