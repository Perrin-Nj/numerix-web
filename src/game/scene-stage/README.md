# scene-stage

Illustrated 3D scenes for in-play questions in `echecs`, `medecine` and `espace`. One archetype (code, reviewed once, lazy loaded) plus one spec per question (data, bound to the question's own numbers). Owner art decision (spec 001, decision 17): layered CSS 3D, inline SVG with gradients and soft shadows, and a light canvas 2D particle layer. No WebGL, no dependency added.

## Public API

```tsx
<SceneStage spec={SceneSpec} source={SceneSource} phase="question" | "ok" | "ko" fallback={<QuestionVisual/>} tier?="full"|"lite" />
```

- `phase="question"`: entrance, then idle loops. `ok` / `ko`: the reveal, using `source.correctAnswer` for reveal-only values.
- Anything that fails (chunk, binding, render) shows `fallback` and is reported (`reportError` in dev, `console.error` in production). Never an empty box.
- The play screen reaches it only through `src/features/play/sceneStageFor.tsx` (one function, called from `StoryScreen`). It returns `null` for a question with no `scene`, so every other world is untouched.
- `bind.ts` is the swappable binding layer. Today the source is a local fixture (`fixtures/pilot.ts`) or the beat payload; when the API serves `question.scene` (see `specs/001-three-worlds-premium/contract-delta.md`) only `sceneStageFor.tsx` changes.

## Files

| File | Role |
|---|---|
| `spec.ts` | `SceneSpec` v1 types and `validateSpec` (pure) |
| `bind.ts` | `resolveScene`: numbers from `text`, `calc`, `math_text`, `visual`, `answer` (reveal only); provenance rule; count cap 60 |
| `describe.ts` | accessible label from the spec's `alt` with resolved numbers |
| `clock.ts` | the one `requestAnimationFrame` loop, jank detection, tier detection, frame sampling (`window.__nxFrames`, only with `?perf=1` or Playwright) |
| `rig.css` | perspective stage, lanes, camera moves, light, lite tier, reduced motion |
| `Layer.tsx` | one depth lane (`z` in px, compensating scale) |
| `fx/Particles.ts` | canvas motes, glints, sparkle burst, fireflies, at most 150 particles, DPR at most 2 |
| `registry.ts` | archetype id to lazy chunk, `ARCHETYPE_META`, `preloadScene` |
| `archetypes/*` | one `.tsx` and one `.css` per archetype |
| `validate.ts` | content gate used by `scripts/check-scene-spec.mjs` |

## Archetypes (pilot)

| id | world | what it draws | bound from the question |
|---|---|---|---|
| `echecs.board-row` | echecs | one lacquered board row, friendly pawns on the question's cells, free squares counted at reveal | `cols`, `covered` (visual cells), `free` (answer) |
| `medecine.dose-tray` | medecine | puppy, dropper, ten-frame tray: `given` blue drops, the rest empty, the missing ones fall in gold at reveal | `total`, `given` (text), `left` (answer) |
| `espace.control-clock` | espace | control centre clock, planet window, robot; hands wind to the time | `hour`, `minute` (visual) |

## How to author a new scene (data only, when an archetype exists)

1. Copy a fixture in `fixtures/pilot.ts` (later: the `scene` field of the question JSON).
2. Pick `archetype`, `setting`, `subjects`, camera, light, hook, reveal ids.
3. Bind every number: `{ from: 'text', index }` (digits of story then prompt), `calc`, `math_text`, `visual` pointer, or `answer` with `reveal_only`. Never type a count. A literal count above 1 must appear in the question (`check-scene-spec` fails otherwise).
4. Write `alt` fr and en with `{name}` holes (every number in an alt must be a bound value). Describe the picture, never the answer; the answer goes in `alt.reveal`.
5. Run `pnpm check:scenes`, add a Storybook case if the archetype is new, then `pnpm scenes:evidence` and send the evidence to the review.

## How to add an archetype

1. `archetypes/<world>.<name>.tsx` (default export, `ArchetypeProps`) and a `.css` next to it. Use `Layer` for 3 to 4 depth lanes: far backdrop (blurred), mid set, the subject lane (z 0), optional foreground (`lite={false}`, never over counted props).
2. Register in `registry.ts` (loader and `ARCHETYPE_META`: burst point, burst delay, sky) and add the id to the API's `seed/scene/archetypes.json` (drift test).
3. Budgets: at most 250 DOM nodes (use one `<path>` for many shapes, `<use>` for repeated art), at most 8 layers, chunk at most 12 KB gzip (`pnpm check:scenes`). Unique SVG ids: never reuse a gradient id across the layers of one scene, and never put a shared `<defs>` in a layer that can be hidden.
4. Story per archetype (question, ok, ko) and one entry in `fixtures`.

## Motion rules (the animation principles every scene must show)

- The base style is the settled picture. Entrances use `backwards` fill; reveals key on `[data-phase]`. With reduced motion every animation is removed and the settled still carries every quantity.
- Only `transform` and `opacity` animate. No `filter` animation, no layout properties.
- Anticipation before action (crouch, lift, squeeze), ease in on a fall, ease out on a landing, overshoot and settle, squash and stretch on landings, stagger 60 to 160 ms between siblings, follow-through (ears, tail, antenna), idle life (breathing, blinking, drifting light, twinkling).
- Right answer: celebratory (hops, rings, sparkles after the story beat). Wrong answer: gentle and instructive (nod, head tilt, the correct situation shown with a glow and numbers). No shake, no red, no flash above 3 Hz (idle loops have a cycle of at least 0.8 s).
- Entrance at most 1.6 s, reveal at most about 2.5 s including the story beat.

## Tiers

`full`: all lanes, drift, canvas, pointer tilt. `lite` (4 cores or fewer, 2 GB or less, or jank in the first second): no canvas, no drift, no blur filter, no decorative foreground lane; every prop and count stays. `reduced motion`: still image, 150 ms fade, no replay button.

## Evidence and the animation REVIEW PROTOCOL

Generate evidence (Storybook running):

```
pnpm storybook                              # port 6006
node scripts/play-scenes.mjs --base http://localhost:6006 --out evidence --sizes phone,tablet,desktop,tv,short
```

Per scene it writes `evidence/<id>/frames/<size>-<phase>-t<ms>.png` (deterministic: animations are paused and seeked, so a frame is exactly t ms into the motion), `evidence.json` (label, DOM nodes, layers, frame time p50 and p95 at 4x CPU, reduced-motion check, flashing check, axe in 3 themes, keyboard replay) and `contact.html` (this scene beside the others for uniqueness, plus the frame strips for question, right and gentle miss).

An independent animation expert (never the author) reviews every question. One row per question in `specs/001-three-worlds-premium/review/<world>-g<grade>.md`:

| # | Criterion | Pass rule |
|---|---|---|
| 1 | Uniqueness | signature differs from every other question in the quest and world; the contact sheet shows a recognisably different composition, objects, camera, light and hook |
| 2 | Match to the question | every number, object and relation of story, prompt and math text is visible and correct; no prop contradicts the story or the world; counts equal the bound numbers |
| 3 | Attention hook | within 400 ms something purposeful draws the eye to the key quantity |
| 4 | Accessibility | `role="img"` label states the quantities; no information only by motion; replay by keyboard; reduced motion still carries everything; axe clean in light, dark, high contrast |
| 5 | Performance | at most 5 percent of frames above 20 ms at 4x CPU; at most 250 nodes, 8 layers; no flash above 3 Hz; lite tier keeps all counts |
| 6 | Motion quality | anticipation, easing (never linear), overshoot and settle, squash and stretch, staggered timing, follow-through, idle life; right reveal celebratory; wrong reveal gentle and instructive; entrance at most 1.6 s |
| 7 | Teaching | the reveal reinforces the explanation, not only the party; a wrong answer shows the correct situation without blame |
| 8 | Tone | no timer, hurry word, emoji; warm, premium illustration; no clip-art look |

Each row ends with a status: `approved` or `rejected` (plus `in_review` and `changes_requested` while open), the failed criteria and a one-line note. Any edit to a spec resets it to `in_review` (the `scene_hash` changes). `approved` records must equal published questions in the three worlds (SC-001).

## Checks

`pnpm check:scenes` (spec content gate and bundle budget), `node scripts/no-cartoon-check.mjs --self-test` (the scoped art allowlist: `src/game/scene-stage/` may hold drawn figurative art; emoji, DiceBear and Fluent packs stay banned there; every other folder keeps every ban), `pnpm exec vitest run --project unit`.
