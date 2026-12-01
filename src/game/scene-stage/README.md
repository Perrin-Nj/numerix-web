# scene-stage

The one place a question scene is drawn. Only real 3D scenes exist: the stage mounts the three.js host (`gl3d/`) for the archetypes listed in `registry.ts`
(`espace.*3d`, `echecs.*3d`). Anything else (no `scene` on the question, an archetype that is not registered, no WebGL, a weak device, a chunk or bind error)
draws no scene at all: `SceneStage` calls `onUnavailable` and the play screen shows the plain layout (story, question, answers, and the question's own
diagram when it carries one).

- `route.ts` routes a seed question to a scene spec (dev tools, the scene gate and the spec export; the API owns what children receive).
- `bind.ts`, `describe.ts`, `delivery.ts`, `validate.ts`: numbers come from the question, alt text, question/reveal split, content gate.
- `registry.ts`: archetype id to lazy chunk, with the static facts (sky, sparkles, objects the scene can draw).
- `rig.css`, `fx/Particles.ts`: the stage frame and the reveal sparkles.

The old 2.5D layered scenes, their fixtures and the CSS/SVG counting picture were removed and are archived in git: see `docs/archive/2D_SCENES.md`
(tag `archive/2d-scenes-v1.6.0`).
