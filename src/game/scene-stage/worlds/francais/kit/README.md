# Language kit (worlds/francais/kit)

Reusable 3D building blocks for every language world (francais, english). Import them from `worlds/francais/kit/*`; the scene builders in `worlds/francais/scenes/*` show how they compose.

| File | API |
|---|---|
| `parts.ts` | `pen(c)`: cached primitives owned by the scene content. `box / ball / cyl / cone / arc(group, colour, size, position, rotation)`, `group()`, `mat(colour)`. |
| `text.ts` | `faceTexture(c, text, {w,h,bg,fg})`: canvas face with real letters; the font stack renders accents (e é è ê à ç) and shrinks long words to fit. |
| `tiles.ts` | `tiles(c, pen)` returns `{ tile(text, {w, col, stone, h}), slot(group, w, x, z) }`. A tile is a lettered block (or a flat syllable stone) with the text on its front and top, `glow(0..1)` lights it gold. Widths: 1 for a letter, about `0.38 * length + 0.9` for a word. |
| `models.ts` | `model(pen, key)` returns a Group about 1 unit tall on y = 0 (animals face +x). `MODEL_KEYS` lists about 110 keys: animals, fruit, clothes, furniture, tools, people, weather, school things. Add a key = add one function. |
| `school.ts` | `schoolProps(scene, own)`: the classroom behind a scene (EnvTheme `school`, kit.ts). |

Scene helpers (`scenes/common.ts`): `place(kit, places, x, z)` puts models on the floor, `rowsOf(widths, maxW)` wraps tiles into rows, `glide(group, from, to, f, h)` arcs a tile to its slot, `counter(kit, n, x, y, z)` shows the running count on one spot (only at the reveal), `ring(...)` gold floor ring. `scenes/cards.ts` has `stand` (picture card on a pedestal) and `twin` (a plate that turns gold).

Adding a world: data table like `data.ts` (one entry per question id, kinds: letterAt, spellCount, cards, choose, tf, syllCount, build, words, families, opp, lines, stacks, parse, pairs, steps), a `route.ts` returning a PilotScene with archetype `<world>.lang3d` and setting `<world>:<id>`, a `plan.ts` (see `francais/plan.ts`), and one line in `registry.ts`, `plan-world.ts`, `Host.tsx`. Rules the builders follow: the answer is drawn only when `plan.R` (reveal), words are plates (>= 11 px) or big blocks, the reveal moves tiles into slots or lights the right card, never only a badge.
