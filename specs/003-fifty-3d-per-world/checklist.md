# Acceptance Checklist: 003-fifty-3d-per-world

**Feature**: [spec.md](spec.md) | Mark `[x]` only with evidence linked in `evidence/`.

## Per world (repeat for espace, echecs, medecine, histoires, francais, english)

- [ ] CHK001 >= 50 ids in `approved.json`, all published, all real 3D (FR-001, SC-001)
- [ ] CHK002 Each quest window `[grade-1,grade]` has >= 8 approved (FR-002, SC-002)
- [ ] CHK003 One skill per chapter of 5, difficulty 1..5, grades 1..4 (FR-003)
- [ ] CHK004 Every id reviewed by >= 2 independent reviewers, author never reviewer (FR-011)
- [ ] CHK005 Gates green: scene-gate, semantic-check, spoiler, alignment (SC-003)
- [ ] CHK006 Frames checked at 390x844, 1024x768, 1920x1080; phone text >= 11 px
- [ ] CHK007 Tone lint clean; picture matches story and answer (FR-004, FR-005)
- [ ] CHK008 World in `scenes_only_worlds` only with >= 50 approved (FR-012)

## World specific

- [ ] CHK010 medecine: no medicine given to people or animals (FR-006)
- [ ] CHK011 histoires: culture review signed; >= 12 countries, 5 regions; facts sourced (FR-007)
- [ ] CHK012 francais, english: language review signed; counts machine-checked (FR-008)

## Release and live

- [ ] CHK020 Frozen-hash test green; espace frames unchanged (FR-010, SC-005)
- [ ] CHK021 Voice clips fresh, stale list empty (FR-013)
- [ ] CHK022 Seed and approved list shipped together, rollback note written (FR-014)
- [ ] CHK023 Owner approved each deploy; `db-content.yml` seed apply done
- [ ] CHK024 `prod-live.mjs` and sample green after each deploy; `regress-strict`, `regress-ui` green
- [ ] CHK025 Perf within budget: `js-weight.mjs`, 60 fps mid phone, reduced motion (SC-006)
- [ ] CHK026 No blocker finding open (SC-004)
