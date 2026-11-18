# Hand-off: web-2 (scene stage and pilot scenes)

Worktree `C:/nx/web-2`, branch `feat/three-worlds-scenes` (from `feat/three-worlds-sdd`). Local commits only, nothing pushed, no PR. Frontend repo only; the API change is another agent's (`contract-delta.md`: `scene` is not served yet, so the pilot uses local typed fixtures behind a swappable binding layer).

## What landed per task id

| Task | State | Where |
|---|---|---|
| T009 allowlist | done, tested | `scripts/no-cartoon-check.mjs` (`SCENE_ALLOW`, `problemsFor`, `--self-test`, wired into `pnpm check:art`); documented in `docs/HUMAN_VISUALS.md` |
| T049 core | done | `src/game/scene-stage/`: `spec.ts`, `bind.ts`, `clock.ts`, `describe.ts`, `rig.css`, `Layer.tsx`, `fx/Particles.ts`, `SceneStage.tsx`, lite tier, reduced-motion still, replay button, fr/en messages. Stories: fr, en, dark, high contrast, TV, reduced motion, lite, per scene question/right/gentle miss, interactive Review harness |
| T050 registry | done except two items | `registry.ts` (dynamic imports, `ARCHETYPE_META`, `preloadScene`), `SceneErrorBoundary.tsx` (fallback + report). NOT done: wiring `preloadScene` to the next beat (the API has no `scene` yet) and the service worker per-world pack (the art is SVG inside the chunks, no asset files exist to precache) |
| T051 choreography | done for the 3 archetypes | idle, entrance, reveal ok and ko (CSS keyframes, one per archetype `.css`); hook point `src/features/play/sceneStageFor.tsx` plus an 8 line change in `StoryScreen.tsx` (import, one `const`, stageKey and stage first branch). Returns `null` without `q.scene`, so every other question is unchanged |
| T052 | done | `scripts/check-scene-spec.mjs` (runs `validate.test.ts`: bind, counts equal bound numbers, no answer leak, alt numbers bound, forbidden props with the clock-in-space case, hand-typed literal count, unique signature, drift test against `seed/scene/archetypes.json` when it exists, `--export` for an API export). In `pnpm check` via `check:scenes` |
| T053 | done except heap leak test | `scripts/check-scene-budget.mjs` (gzip: core 10.3 KB of 25, archetypes 4 to 5 KB of 12); `scripts/play-scenes.mjs` evidence generator |
| T054 a11y | done | `role="img"` label with quantities (answer only at reveal), props `aria-hidden`, keyboard replay, reduced motion e2e (zero running animations), axe in light/dark/high contrast, flashing check (every idle cycle at least 0.8 s, so at most 1.25 Hz) |
| T055 pilot | 3 scenes authored and measured, review `in_review` | `espace.horloge.001`, `echecs.cases.004`, `medecine.doses.001` in `fixtures/pilot.ts`; `review/pilot.md` |

Unit tests: `pnpm exec vitest run --project unit` (18 pass). New vitest project `unit` added in `vitest.config.ts`.

## The three pilot scenes

- `espace.control-clock`: control centre clock whose hands come from `visual.data.hour/minute` (wind to the time with spring overshoot), planet window with slow bands and twinkling stars, small robot (breathing, blinking, antenna glow, hover bob). Right: chime rings, numeral circled, robot jumps with arms up and a happy face. Gentle miss: hour hand then minute hand glow (the small hand tells the hour), robot tilts its head.
- `echecs.board-row`: lacquered board row, 8 squares from `visual.cols`, 6 pawns on the question's own cells (squash and stretch drop-in, breathing, blinking), free squares hidden-then-numbered. Right: hop wave, numbered free squares. Gentle miss: slow nod wave, last pawn tilts its head, counting glow 1, 2.
- `medecine.dose-tray`: puppy (tail wag, ear sway, blink, head look), dropper, ten-frame tray of 20 places; the 12 given drops fall in at entrance, 8 empty places stay. Right: dropper squeezes, the 8 missing drops fall gold with ripples, badge 8, puppy hops twice. Gentle miss: same fall slower, puppy tilts its head. 12 + 8 = 20 is countable at rest and after.
- Numbers are never typed: `total` and `given` read from the sentence, `cols` and `covered` from the visual, `left` and `free` from the answer at reveal only. Test: the same spec given 48 and 31 renders 48 and 31.

## Evidence

- Full frame sequences (5 viewports phone 360x740, tablet 820x1180, desktop 1280x720, tv 1920x1080, short 600x400; question t=0, 400, 1200, 3000 ms; right and gentle miss t=0, 300, 700, 1100, 1500, 2200, 3500 ms; deterministic, animations seeked): `C:/nx/evidence-web-2/<question-id>/frames/*.png`, `contact.html`, `evidence.json` (outside the repo, about 90 PNGs per scene).
- In the repo: `specs/001-three-worlds-premium/review/evidence/<id>/evidence.json` and key frames `phone-*`.
- Measured at 4x CPU throttle (headless Chromium, 360 px): nodes 172 / 222 / 214 of 250, 4 layers of 8, frames above 20 ms 1 to 3 percent (limit 5), idle cycles at least 0.8 s, axe clean, keyboard replay, reduced motion calm.
- Regenerate: start Storybook, then `node scripts/play-scenes.mjs --base http://localhost:6006 --out evidence --sizes phone,tablet,desktop,tv,short` (flags `--only`, `--tier lite`, `--throttle`).

## Honest quality statement and remaining work

- The espace and medecine scenes reach the intended illustrated warm level; I would ship them to the expert review. The echecs scene is the weakest: the pawn characters are charming but small and plain on a phone, and the board strip is flat. I would bring an illustrator and a motion pass on `echecs.board-row` (a deeper board with several rows dimmed, richer pieces, a second character) before approving. Not shipped as approved.
- No real device test: 60 fps is verified only as 4x throttled headless Chromium. A mid Android phone run and a Safari iOS check are still needed (the stage uses only transform and opacity plus one static blur on the far and near lanes; the blur is dropped in the lite tier).
- Not done: heap leak test over 30 scenes, next-scene `preloadScene` wiring and service worker precache (nothing to precache yet), device-tilt (pointer tilt only), the StoryScreen composition was only type-checked and linted, not run against a live API (no `scene` field is served). The embedded `visual` plane rule of the plan (a question that also has a `visual` the child must read) is not implemented: for the pilot the scene itself draws the question's picture (clock, row, tray); `QuestionVisual` is the error fallback.
- Lite tier and the reduced-motion render were checked by the machine checks, not yet judged by eye on every frame.
- Frame evidence is seeked CSS animation plus a live canvas layer; the canvas sparkles are not deterministic frame to frame.
- Flaky tooling note: Storybook hot reload during a run can make Playwright fail with "Execution context destroyed"; rerun.

## How to author a new scene

See `src/game/scene-stage/README.md` (authoring, archetype rules, motion rules, the animation review protocol with the 8 criteria, evidence commands). In short: pick an archetype, write a spec whose numbers are all bindings, write fr and en `alt`, run `pnpm check:scenes`, add a fixture or the question JSON `scene`, run `scripts/play-scenes.mjs`, hand the evidence to the independent animation expert.

## Coordination

- `StoryScreen.tsx` change is minimal on purpose (8 lines) to merge cleanly with the layout branch `feat/three-worlds-layout`: if the other agent rewrites the stage expression, keep `sceneStage && !showHow ? sceneStage : <existing chain>` and `stageKey` using `scene-<beat id>` for scene beats so the stage does not remount between question and reveal.
- API side needs (not done here): `question.scene` (SceneSpec v1, plan 2.2), `seed/scene/archetypes.json` with ids `echecs.board-row`, `medecine.dose-tray`, `espace.control-clock`, and `calc` is not sent by the API, so web specs bind from `text`/`visual` instead of `calc`.
