# Archived: the old 2D scenes

Decision (owner): only the real 3D scenes are acceptable. The non-3D scenes were removed from the shipped code and kept in git.

Where they live: the tag `archive/2d-scenes-v1.6.0` (main at v1.6.0, commit f28bc6a). Everything below is in that tag.

## What was removed

- The 2.5D layered scene stage archetypes: `src/game/scene-stage/archetypes/*` (board-row, dose-vial, control-clock, board, chart, group, sky-count),
  `worlds/echecs/archetypes/*`, the espace 2D archetypes (`room-count`, `tag-row`, `hop-line`, `chain`, `gauge`, `panel-wing`, `star-grid`, `Rooms`, `kit`, `espace.css`).
- Their kits and art: `kit/echecs.*`, `kit/medecine.*`, `kit/espace.tsx`, `kit/worlds.*`, `kit/Sprite.tsx`, `kit/moves.css`, the drawn glyphs, `Layer.tsx`, echecs `coach/frame/glyphs`.
- Fixtures and pilots: `fixtures/*` (pilot specs, samples, espace clock), `worlds/echecs/samples.generated.ts`, `worlds/espace/seed.json` and `fixtures.ts`, their stories and tests.
- The counting picture and outcome simulation: `src/game/scene-picture/*` (ScenePicture, layout), `src/game/outcome-sim/*`, `scripts/check-scene-layout.mjs`, `scripts/check-scene-brief.mjs`.
- The play screen no longer draws the world hero, a scene photo or the counting picture behind a question.

## What replaces them

A question with no 3D scene (no `scene` from the API, scenes switched off in admin, an unregistered archetype, no WebGL, a weak device, a load or bind error)
shows the plain layout: the story, the question and the answer controls, plus the question's own diagram (clock, grid, number line) when it has one. No picture, no empty frame.
`SceneStage` reports the failure through `onUnavailable`, and `StoryScreen` then drops the stage for that beat.

## How to restore

```
git fetch origin tag archive/2d-scenes-v1.6.0
git checkout archive/2d-scenes-v1.6.0 -- src/game/scene-stage src/game/scene-picture src/game/outcome-sim
```

then bring back the registry loaders and the pilot special case in `src/dev/qa-beat.ts`, `src/dev/scene-gate.test.ts` and `specs-export.test.ts`
(see the diff of the archive PR). The 3D host falls back to a 2D archetype named by `spec.fb` once its loader is registered again.
