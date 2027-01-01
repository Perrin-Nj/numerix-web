# B-web tasks: grades up to 6 (web side)

Source: plan.md section B. API side: p5-api feat/grade-6-plumbing c53caf1.

- [x] W1 contracts/openapi.yaml: Child.grade, ChildCreate.grade, ChildUpdate.grade, catalog `grade` param max 4 -> 6; regen src/data/api/schema.d.ts (`pnpm gen:api`); redocly lint baseline unchanged (10 errors, 16 warnings before and after).
- [x] W2 src/features/parent/grades.ts: pure rules. A grade 1..4 is always offered. Grade 5/6 is offered only when some world with `ready === true` has `grade_max >= grade`. No global max.
- [x] W3 ChildForm: chip radio grid of 6 grades (3 cols, min-h-12), unserved grades disabled with "Bientot" / "Coming soon". Existing grades 1-4 unchanged.
- [x] W4 ChildOverview: "Passer en annee N" button (parent area), confirm Dialog saying progress and stars are kept, PATCH grade+1 via useUpdateChild. Hidden at grade 6 or when next grade not served. Never automatic.
- [ ] W5 (skipped) end-of-year suggestion chip: needs journey completion data for all quests of the grade; not cheaply available in the parent area. Follow-up.
- [x] W6 vitest (node env, pure logic) src/features/parent/grades.test.ts.
- [x] W7 lint, tsc, unit tests.
