# A. Short home - tasks (Spec Kit SDD, derived from plan.md section A)

Acceptance: home <= 2.5 screens at 390x844 with 12 worlds, 200 cards, 6 quests. Tap targets >= 48px. fr-CA first, en-CA mirrored.

- [x] T1 Pure helper `src/features/play/homeLayout.ts` (caps: 4 worlds, 4 cards, 4 menu tiles; last-played world first) + vitest.
- [x] T2 Pure helper `src/game/journey-path/grades.ts` (group nodes by grade, current + next visible, past behind chip) + vitest.
- [x] T3 HomeFeed: one horizontal world row (<= 4 tiles + "Tous les mondes" tile), remove stacked WorldTeasers, menu <= 4, recent cards <= 4 + "Toutes mes cartes" icon tile to /play/collection. Tour target `#tour-worlds` kept on the row.
- [x] T4 JourneyPath: grade badge headers (big digit + stars), current + next grade only, "Annees precedentes" chip, never collapse once opened, auto-scroll to current quest.
- [x] T5 Messages fr-CA + en-CA.
- [x] T6 QA: update `scripts/qa/home-sections.mjs`; new `scripts/qa/home-length.mjs` (route-mocked home, no server data needed).
- [ ] T7 lint, typecheck, vitest.

Follow-ups (not in this repo): API `recent_cards` cap of 4 in the home handler (p5-api); API must send `grade` on JourneyNode (client reads optional `grade`, single ungrouped list when absent).
