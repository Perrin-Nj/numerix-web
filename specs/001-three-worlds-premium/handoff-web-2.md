# Hand-off: web-2 (scene stage, round 3)

Worktree `C:/nx/web-2`, branch `feat/three-worlds-scenes`. Local commits only, nothing pushed, no PR, no AI attribution. Round 1 and 2 (rig v2, pilots rebuilt to their briefs) are in the earlier commits; this round adds the shared kits, the router, the story-objects gate, the control-room first pilot and the coverage count.

## What shipped

- **First pilot: control-room clock.** `espace.control-clock` view `approach`: night control room, big wall clock (any hh:mm, hands wind in with overshoot), window onto the station and a cargo rocket gliding in from the left and settling at the dock (dock lights blink amber, turn green on the right answer). Fixtures `fixtures/espace-clock.ts`: the owner's text ("un peu apres 2 h ... une fusee de cargo s'approche de la station", 2:05) and seed `espace.horloge.106` (docked, 2:45). Stories `FirstPilotApproach*`, `ControlRoomDocked`. The same archetype also draws the day pad view and the clinic view (`medecine.clinic-clock`, 15 questions).
- **Pilot review defects**: perf (board-row: no in-svg blink, no rocking raster: 13.5 percent of frames over 20 ms in production at 4x CPU down to 2.7 percent; nine sampled scenes measured on a production storybook build, all 0.5 to 2.7 percent, review record has the table), no animation inside filter layers (no filters at all), no hard-typed time, per-aspect `--u` layout, pointer parallax only on lanes, wrong reveals visible (counted numbers, long hand pulse, ghost value), puppy eye line (round 2).
- **Shared kits**: `kit/glyphs.tsx` (30 characters and items, only the used symbols are rendered), `kit/worlds.tsx` + `worlds.css` (skin and backdrop per world, draws the room objects a question names), `kit/echecs|medecine|espace`, `kit/moves.css` (hook, right, wrong library), `Sprite`/`Shadow`/`Motes`.
- **Archetypes (11 of the ~60 budget)**: control-clock, clinic-clock, grid-board, mat-grid, star-grid (`archetypes/board.tsx`, 3 skins), piece-bars, shelf-chart, star-chart (`chart.tsx`, bars and pictographs), sky-count (text-only space stories), plus pilots board-row and dose-vial.
- **Router** `route.ts`: `routeQuestion(world, seedQuestion)` picks the archetype and builds the bound SceneSpec (numbers from visual pointers or text; spelled numbers 2 to 12 count). A question no rule fits returns `{skip: reason}`.
- **Gates**: `objects.ts` + `validate.ts` rule `story-objects` (every object the question names must be in `spec.requires` and in the archetype's `can`); `coverage.test.ts` (in `pnpm check:scenes`) routes and gates the 343 seed questions; existing brief check (pilots), budget check, unit tests (25 pass).
- Stories per archetype and state (question, right, gentle miss), plus the existing English/French/dark/high contrast/reduced motion/lite/TV and the `Review` harness (all fixture ids).

## Coverage (gate-passing scenes out of the 343 seed questions)

Routed and passing the gate: **307 of 343** at the last full run (echecs 118/124, medecine 109/122, espace 80/97; rerun `COVERAGE_OUT=cov.json pnpm exec vitest run --project unit src/game/scene-stage/coverage.test.ts` for every reason). Per archetype: grid-board 73, piece-bars 44, mat-grid 48, shelf-chart 43, clinic-clock 15, control-clock 8, star-grid 6, star-chart 5, sky-count 61, board-row 1, dose-vial 3.
"Covered" means: scene exists, numbers bound to the question, counts equal the bound numbers, no answer leak before reveal, alt numbers bound, every named story object drawable. It does NOT mean an animation expert approved it: only the three pilots and about nine sampled scenes have frames and perf numbers.

## Gaps (honest)

- 36 uncovered: 10 espace stories with no number to draw, number lines (bonds, distances, decompte, partie, horaire: need a `hop-line` archetype), 5 grids over 60 items (need a grouping archetype), dice, a few names the archetype cannot draw (astronaut in a clock scene).
- Only sampled scenes were looked at frame by frame; the other covered ones are gate-checked, not eye-checked. The independent expert must sample per archetype and per skin.
- Generic archetypes give variety by tint, camera, light, hook and skin, not by hand-drawn setting per question: two grid questions in the same world look related. The brief files (313 scene lines) are not yet conformance-checked beyond the three pilots (specs carry `brief.id` only).
- Pawn blink inside the svg was removed in board-row for perf (blinks remain in glyph-free characters of the dose and clock scenes); pawn expressions are the mood swap (happy, brow, look).
- Not measured: a real mid-range phone, Safari. Production timing was taken on a `storybook build` served statically, headless Chromium, 4x CPU throttle.
- The render-audit route `/dev/question/[id]` (branch feat/render-audit) was not available in this worktree; scenes were reviewed in Storybook. Not wired: API `question.scene`, next-scene preload, service worker pack.

## How to author

1. Question in an existing family: nothing to write. `routeQuestion` builds the spec; add the id to a stories sample if you want it in Storybook (`fixtures/samples.ts`).
2. New family or a question that needs its own look: copy a spec in `fixtures/`, pick `archetype`, `setting`, ids from `moves.ts`, bind every number, list the objects the text names in `requires`, write `alt` fr and en with `{name}` holes, add `brief` keywords from `scene-briefs/<world>.md`, run `pnpm check:scenes`.
3. New archetype: `archetypes/<world>.<name>.tsx/.css`, register in `registry.ts` (loader, META with `can`), add its glyphs to `kit/glyphs.tsx` and room objects to `kit/worlds.tsx` if needed, add a route rule in `route.ts`, a story, then `node scripts/play-scenes.mjs --base <storybook> --ids <id>` for the perf gate (at most 5 percent of frames over 20 ms at 4x CPU, at most 250 nodes).
4. Evidence: `C:/nx/evidence-web-2/v3/<id>/<size>-<entrance|idle|ok|ko>.png` (phone 360, tablet 820, desktop 1280, TV 1920, plus `phone-reduced-*`), perf JSON in `C:/nx/evidence-web-2/v3p`, `v3q`, `v3r`, `prod`.

## Commands

`pnpm check:scenes`, `pnpm exec vitest run --project unit src/game/scene-stage`, `pnpm exec storybook dev -p <port>`, `node scripts/play-scenes.mjs`.

## Round 4 (response to the expert's round 3 rejection)

Honest scope: engine, gates and the control-room pilot. The per-question art of the generic archetypes is still generic: world authors now have the tools below to make it specific.

Done:
1. Production translate bug: root cause is the minifier (lightningcss) dropping an individual `translate` that shares a rule with `transform`. `.bd-plane` now uses one `transform`; `css-prod.test.ts` compiles every scene stylesheet with the production minifier and fails on any lost translate, rotate or scale. Verified on a production Storybook build: grid board centred and inside the stage at 360 px (frames in `C:/nx/evidence-web-2/v4p` while they exist).
2. Control-room clock: station with docking tube and three dock lights, cargo rocket glides in, holds short of the dock, docks at the right answer and the lights turn green; crew member (waves, tilts), radar sweep and monitors that fill wide stages (hidden on narrow ones), readable digital time chip at the reveal, clock digits fixed (no grey, 11 and 12 apart), N rockets on the pad from the text ("trois fusees"). Reachable by seed questions: horloge.109 ("arrive") routes to `approach`, horloge.106 ("arrimee") to `docked`, 101/103/105 to `pad` with the right number of rockets.
3. Refusal of stand-in glyphs: counted objects come from the visual's own icons or the noun the text names; unknown icon, undrawable named object (people are drawn as people, suits as astronauts, panels and crates have glyphs; others refused) or no noun gives `{skip: reason}`; no named noun means neutral blocks. Alt labels use the nouns and counts with correct plurals.
4. New archetype `group-by` (n containers of m objects, bound from the text, skip-count and total). Charts now draw every item up to 40. Not built: compare-take, hop-line, perimeter-grid, order-cards, scale, queue, number-line scene (the number-line questions stay refused).
5. Ten rooms (3 echecs, 3 medecine, 4 espace) chosen from the question's words; label plates for contrast on pale scenes.
6. Coverage report with hand-made vs generic and per room: `COVERAGE_OUT=cov.json pnpm exec vitest run --project unit src/game/scene-stage/coverage.test.ts`.

Numbers (this tip): 274 of 343 questions pass the gate (echecs 110, medecine 104, espace 60); the other 69 are REFUSED on purpose (undrawable nouns, number lines, no number in the text, over-cap groups) and fall back to the neutral stage. Hand-made scenes: 3 (board-row, dose-vial, clock fixtures) plus the generic archetypes; rooms are used 7 to 45 times each.

What a world author can do now: add a room (CSS block), add or draw a glyph for a missing noun (`kit/glyphs.tsx`, `objects.ts` vocabulary, `can` list), hand-write a spec for a question that deserves its own look, add a route rule for a new relation, add an archetype from the board/chart/group templates, and see the refusal reason of every question in the coverage report.
Still missing: expert re-review of this round, per-question hand-drawn settings, relation archetypes listed above, brief keyword conformance for the 313 brief lines, Safari and real phone runs, API `question.scene`.
