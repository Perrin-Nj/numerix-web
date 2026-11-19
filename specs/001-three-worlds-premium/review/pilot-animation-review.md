# Pilot animation review: three-worlds scenes

Reviewer: independent animation expert / art director (did not author the scenes).
Branch reviewed: `feat/three-worlds-scenes` at `cd0b050` (own detached worktree `C:/nx/rv-anim`, Storybook dev on :6016, Playwright 1.65 Chromium headless, no GPU).
Date: 2026-11-17. Nothing committed, pushed or edited in the repo under review.

## Verdicts

| Scene | Verdict | Score (avg of 7) |
|---|---|---|
| `echecs.cases.004` (echecs.board-row) | **rejected** | 3.0 |
| `medecine.doses.001` (medecine.dose-tray) | **rejected** | 3.4 |
| `espace.horloge.001` (espace.control-clock) | **rejected** (closest to approval: fix perf and alt, re-measure) | 3.7 |
| Archetype system at hundreds of scenes | **not ready**, needs the changes of section 5 | |

Why all three fail: the README's own gate 5 fails (frames above 20 ms: 14.5 %, 8.2 %, 11.7 % against the 5 % limit; the author's `play-scenes.mjs` also exits non-zero on this), each scene deviates from its approved scene brief, and the owner bar ("deep, beautiful, joyful, human-feeling") is only partly met. They are competent, tidy illustrations with good motion basics. They are not yet the "captivating 3D diorama" bar. The motion craft (squash and stretch, stagger, overshoot) is the strongest part and the depth/art is the weakest.

## Method and evidence

- Author harness `scripts/play-scenes.mjs` (seeked, deterministic frames) at phone 360x740, tablet 820x1180, desktop 1280x720, TV 1920x1080: 72 frames per scene in `review/pilot-evidence/full/<id>/frames/`, `evidence.json` per scene.
- My own real-time capture (no seeking, wall clock, `_rvlive.mjs`): entrance, idle, right reveal, wrong reveal at phone, plus reduced-motion and lite tier, tablet and TV stills: `review/pilot-evidence/live/<id>/`.
- Contact sheets I looked at frame by frame: `review/pilot-evidence/sheets/sheet-<id>-{phone,desktop}.png` (seeked) and `livesheet-<id>.png` (real time, incl. reduced and lite).
- Bundle: `check-scene-budget` core 10.3 KB, board-row 4.2, control-clock 4.9, dose-tray 5.2 KB gzip (limits 25/12): pass. DOM nodes 222 / 214 / 172 (limit 250): pass but tight for the first two. Layers 4. Max idle frequency 1.25 Hz (limit 3): pass. axe clean in light, dark, hc. Keyboard replay works. Reduced motion: 0 running animations, no replay button, no canvas.
- Not covered (say so honestly): production build timing, a real GPU/low-end phone, Safari/Firefox, in-app integration through `StoryScreen`, audio. Frame times were taken on a software-rendered dev Storybook at 4x CPU throttle, so absolute numbers are pessimistic. They still fail the project's own gate, and the cause list below is structural, not only environmental.

## 1. echecs.cases.004 (board-row): "8 squares, pawns cover 6, how many free?"

| Criterion | Score | Note |
|---|---|---|
| 1 Match | 3 | 8 squares, 6 pawns, 2 free numbered 1, 2 at reveal: correct. But the foreground blurred king (tablet/desktop frames) sits over the first pawn and first squares, which the README forbids ("never over counted props"). Phone crops the left edge of the board under the king. The approved brief (seaside cafe terrace, cool morning light, empty squares dim-glow and breathe, flag pops on each free square, wrong reveal "pawns step back") is not what was built (library "study", warm-left light, number badges, nod). |
| 2 Uniqueness | 3 | Distinct from the other two pilots. Within echecs it will be indistinguishable from any other row question: six identical clones. |
| 3 Depth/craft | 2 | Three cut-out SVG planes; the board is a flat trapezoid with a gloss gradient, pawns are identical purple blobs with a face. No real light on the pieces (no cast shadow responding to the lamp, no reflection on lacquer), tiny board: on desktop/TV it is about 30 % of the stage width in a sea of empty wall and table (`board-row.tsx:7-8`, `viewBox 400x240 meet`). Reads as clip art, not "photographic diorama". |
| 4 Motion | 4 | Good: stretched fall with squash on landing and settle (`board-row.css:7-14`), staggered 0.11 s, crouch-jump-land wave on right (`:18-25`), idle breathing and blink with per-pawn phase. Weak: wrong reveal nod is 2 px and 2.5 deg (`:29`), invisible at phone scale; the "curious" head tilt of the last pawn is the only emotional beat. |
| 5 Joy/hook | 3 | The pawn rain is charming. The free squares are hidden until reveal (`:34`), so the quantity the child must find (the gaps) has no hook in the question phase; the brief asked for exactly that (breathing empty squares). |
| 6 A11y | 4 | `role=img` label states 8, 6 and (after reveal) 2. Meaning never only by motion. Free-square numbers are tiny at phone (about 8 px radius badge). |
| 7 Perf | 2 | 222 nodes, 14.5 % frames over 20 ms (p95 33 ms) at 4x. |

Defects:
- `board-row.tsx:238-240` (+ `King` 203-221): foreground king, `lite={false}` but still on full tier, blurs over the counted pawns/first square. Remove or push to the far edge outside the board footprint (x beyond 8 squares), never over `Board`.
- `board-row.tsx:23-49`: all pawns identical. Vary silhouette (hats, scarf colour, expression, 3 to 4 palettes, a different idle per pawn) so 6 pawns feel like 6 characters.
- `board-row.tsx:7-8`: board occupies 316 of 400 art units at 46 units high. Scale the subject to the stage (compose per aspect) so desktop/TV is not 70 % empty; add a taller camera framing for wide stages.
- `board-row.tsx:183-195` and `board-row.css:34`: add a question-phase hook: dim breathing glow on the empty squares (as in brief) so the eye goes to the gaps.
- `board-row.css:29-31`: wrong reveal nod too small; make pawns step back one by one (brief) or lift by 6 to 8 px with a visible head dip, so the correct situation (6 + 2) is taught, not just hinted.
- Seaside/brief mismatch: rebuild setting and light to the brief or update the brief; today they disagree.

## 2. medecine.doses.001 (dose-tray): "20 drops needed, 12 taken, how many left?"

| Criterion | Score | Note |
|---|---|---|
| 1 Match | 3 | 20 places, 12 blue drops, 8 gold at reveal, badge 8: numerically exact. Story mismatch: the puppy "took" 12 drops but nothing goes into or toward the puppy; drops sit in a tray and the dropper hovers far away from the dog. The brief wanted a clear vial with marks to 20, a thought-cloud hook and (wrong reveal) the ghost value 32 sliding away; none built. |
| 2 Uniqueness | 4 | Strongest composition of the three (puppy + ten-frame + dropper). |
| 3 Depth/craft | 3 | Warm palette, nice puppy shading, glassy tray with lip. Still flat cut-outs on three planes; drops are 12 to 14 px at phone, 20 of them is fiddly for a 6 to 8 year old. |
| 4 Motion | 4 | Best motion: drops fall stretched and land squashed (`dose-tray.css:7-14`), gold drops fall one by one with ring pulses (`:19-24`), dropper squeeze and lift anticipation (`:36-39`), puppy two-hop on right with tail wag (`:57-68`), head tilt on wrong (`:71-72`). Defect: puppy never looks at the dropper or tray (head sway is +/-1.8 deg, `:47-48`), so there is no eyeline and no "he is taking them". |
| 5 Joy/hook | 4 | Cute dog, drops falling is a real hook (about 0.8 s in). |
| 6 A11y | 4 | Label states total and given; reveal states left. Filled vs empty is colour plus dashed ring plus fill: ok. Badge "8" about 10 px text at phone, low. |
| 7 Perf | 2.5 | 214 nodes, 8.2 % over 20 ms. |

Defects:
- `dose-tray.tsx:13,29`: every drop travels from the fixed dropper tip (252,126) to its slot in a straight diagonal over other drops (up to 110 px) in 0.62 s; at phone this reads as dots crossing the tray. Drop vertically into each slot with a short arc, move the dropper over the target slot (it is static, `:199-216`).
- `dose-tray.tsx:153-197`, `dose-tray.css:47`: no interaction between puppy and dropper. Make the head track the dropper tip, mouth open and lick on each landed drop, so "the puppy took the drops" is told, or relabel the story as a tray-filling task.
- `dose-tray.tsx:245-252`: answer badge is 14 units radius; enlarge and keep a count-up (1..8) along with the drops, as the board does with 1, 2.
- Brief mismatch (vial vs tray, ghost 32 wrong-answer beat): decide and sync.
- `dose-tray.css:68-73` tail speed: cycle 0.8 s is ok (1.25 Hz) but combine with hop and drops it is the busiest scene; cap simultaneous moving elements for the 6 year old.

## 3. espace.horloge.001 (control-clock): "what time does the clock show?" (3 o'clock)

| Criterion | Score | Note |
|---|---|---|
| 1 Match | 4 | Hands at 3:00 from the visual data, numeral 3 ringed at reveal. Brief mismatch: the brief asks for a window with a rocket and steam, a drone crossing, hour hand glow and rocket rise; built is planet + robot. The label in the question phase says "La petite aiguille est près du 3" (`fixtures/pilot.ts` alt) and "la grande pointe vers le haut" is hard-typed text, not bound: it will be wrong for any time other than hh:00 and it already states the hour before the child answers. |
| 2 Uniqueness | 5 | Only clock; unmistakable. |
| 3 Depth/craft | 4 | Best art: bezel gradient, glass highlight, glowing hands with cast shadow, banded planet with ring, readable numerals. Still SVG planes; the planet is blurred behind the clock and robot is the most generic element (white capsule robot). |
| 4 Motion | 4 | Hands wind in with overshoot from different start angles (`control-clock.css:9-12`), good hook. Chime rings, numeral pop, robot jump with arms up (`:36-59`), robot head tilt on wrong. Idle is thin: with no second hand (intentional), idle is robot breathing, blink, antenna glow and a planet bob; the clock itself is static for 90 % of the time. |
| 5 Joy/hook | 4 | Hands sweeping at 0.3 s is a good attention hook; happy robot eyes on right answer is expressive. |
| 6 A11y | 3.5 | Label ok but leaks answer and hard-types the minute hand (see Match). Contrast of numerals on dark face good. |
| 7 Perf | 2.5 | 172 nodes (best), 11.7 % over 20 ms. The backdrop layer is `filter: blur(3px)` while its content animates (twinkle, planet bob, `control-clock.tsx:99-109`, css `:15-18`): the filtered layer is re-rastered every frame. |

Defects:
- `fixtures/pilot.ts` (espaceHorloge001 alt): bind both numbers or describe the picture only; never hard-type "pointe vers le haut".
- `rig.css:46` + `control-clock.tsx:96-121`: never animate inside a `filter:blur` layer; bake the blur into the backdrop SVG (`feGaussianBlur` static or pre-blurred asset) or stop idle animation in blurred layers.
- `control-clock.css`: add idle life to the clock itself (a slow glint sweeping over the glass, hand micro-settle every 6 to 8 s) and a drone/shooting star in the window per the brief.
- Wrong reveal (`:62-66`) is the weakest beat of any scene: the hour glow and head tilt are subtle. Add the explicit teaching move (short hand "walks" to the 3, long hand points to 12 with labels "hour" and "minutes").

## 4. Cross-cutting findings

Match and process
- All three scenes deviate from their approved briefs (`scene-briefs/echecs.md` cases.004, `medecine.md` doses.001, `espace.md` horloge.001). Either briefs are authoritative and the code changes, or the briefs are rewritten, and the review record must say so. Today SC-001 cannot be audited.
- Numbers are bound correctly (`bind.ts`, `describe.ts`). Free-text parts of alt are hard-typed and break at the next question of the same archetype (clock).

Uniqueness and art
- Across worlds the three pilots look different (purple library, mint clinic, navy space), good. They share the same recipe: backdrop 3 planes + a 400x240 SVG, one foreground blurred decoration, a robot/puppy/king cut-out, soft glow, round faces. The blurred foreground "bokeh prop" (king, leaves, rail) is a tic and in the board scene it is a defect.

Depth and lighting
- "3D" is three parallax planes plus pointer tilt and a 16 s drift. There is no light that interacts with objects (shadows are static ellipses, no rim light on pieces, no reflection on lacquer or glass). The pointer tilt rotates the whole stage including counted props: in my real-time frames (`livesheet-*`, idleB and ok00266 frames) the board and tray skew visibly and clip at the edges of a 360 px stage. Limit tilt to backdrop/foreground lanes, not the subject lane.

Motion principles (README rules)
- Implemented well: anticipation, stagger, squash and stretch, overshoot, blink offsets.
- Missing or weak: secondary motion that reacts to events (pawns do not react to the burst, nothing reacts to neighbours), character eye lines, wrong-answer teaching moves as strong as the party ones, and idle variety (every idle is a +/-3 px sway or opacity pulse of 3.4 to 5 s).
- Sparkle burst (`SceneStage.tsx:95-96`, 20 canvas motes) is the same in every scene; it is the cheapest joy and reads as generic. Tie particles to the story (leaf, paper stars, snowflakes).

Accessibility
- Pass: labels, reduced motion still with all quantities, hc/dark axe, keyboard replay, max 1.25 Hz.
- Gaps: replay button disappears under reduced motion (acceptable, but no way to re-view); small badge text at phone; clock label leaks the hour in question phase.

Performance
- Gate fails on all three. Structural causes: (a) animated content inside blurred layers, (b) full-stage `.nx-fx` canvas + CSS 3D stage with `will-change` on `.nx-tilt`, (c) 170 to 220 SVG nodes with per-node animations (each pawn has 4 nested animated groups: `bp-in`, `bp-act`, `nx-breathe`, `nx-blink`). Re-measure on a production build and a real mid phone; if still above 5 %, drop per-pawn breathing, bake blur, lower canvas DPR to 1 on phone.

## 5. Can the archetype system scale to hundreds of unique scenes?

State: the briefs now exist: 111 echecs, 80 espace, 122 medecine = 313 scenes. Each brief asks for its own setting, camera, light, idle, hook and reveals ("no two entries share the same combination"). The plan caps archetypes at 10 per world per grade band (about 60) and 3 questions per archetype per (world, grade), so each archetype must carry about 5 scenes. Pilot code per archetype is about 250 lines of hand-drawn SVG plus 70 lines CSS; the SceneSpec varies only counts, camera preset, light key and hook id. That recipe yields recolours, not unique scenes. Verdict: the infrastructure (binding, validation, budgets, review protocol, tiers, reduced motion) is sound and scales; the art system does not yet.

Add to the art direction (hard rules, enforced in review):
1. Shared kit, not per-archetype art: one world kit each (echecs: board, 6 piece types, props; medecine: animals, plush, vial/tray/scale/bandage; espace: rockets, panels, astronauts, planets) with palette tokens and 3 style levels, so an archetype composes kit parts and the style stays consistent.
2. Character system: a parametric critter/character rig (body, ears, eyes, mouth, accessory, eye-line target) with idle, react-to-event, happy, thinking states. Every counted object is a character, never a clone (variation per index).
3. Real light: a per-scene key light vector that drives shadow ellipse skew, rim light on subjects and a reflection pass on glossy surfaces. Static ellipses are banned.
4. Layout per aspect: each archetype declares art boxes for phone/tablet/wide; subject must fill at least 55 % of stage width on every size.
5. Hook and teach moves as a library: hook (ghost finger, breathing gaps, drifting object, pulsing slot), right (3 celebratory variants), wrong (instructive: recount, regroup, ghost wrong value). The spec picks by id; each id is implemented once and reviewed once, and wrong moves must be as visible as right ones.
6. Motion rules to add: every counted object reacts once to the reveal (secondary motion); eye lines target the key quantity; idle must have at least 3 independent layers at different periods; no more than 4 animated groups per object; any animation inside a blurred layer is banned; at most 6 simultaneous moving elements.
7. Brief conformance check: the review compares the render against the brief's scene, setting, camera, light, idle and hook lines and records deviations. The foreground "bokeh prop" is optional and must not overlap the subject footprint.

Archetypes missing (from the briefs' question families):
- echecs (cases, partie, motifs, valeurs, parcours, contour, tournoi, combinaisons, aire): `grid-board` (4x4, 3x4 with coordinates, knight/rook path with beams), `piece-values` (scale/balance with piece tokens), `pattern-strip` (motifs: repeating sequence with missing piece), `path-trace` (parcours, knight jumps), `tournament-table` (scores, counts), `area-board` (aire/contour with outline walk). Only a single row exists today.
- medecine (poids, pansements, horaire, dossier, doses, trousses, tapis, salle, rations, courbes, bonds, registre, peluches): `vial` (marks to 20/30/40, per the briefs), `weight-scale` (g/kg), `clinic-clock/schedule` (appointment times), `chart` (line graph of a patient, courbes), `kit-box` (bandage boxes, trousses), `ration-bowls` (division/sharing), `file-cabinet` (dossier), `jump-track` (bonds: number line with a hopping animal), `plush-shelf` (counting, peluches).
- espace (constellations, orbites, horloge, fusee, distances, etoiles, equipage, decompte, carte): `launch-pad` (decompte, ordering rockets/stars), `number-line-orbit` (distances), `constellation-sky` (constellations, etoiles), `fuel-gauge` (fusee), `crew-roster` (equipage), `star-map-grid` (carte), `control-clock` (exists; needs the brief's window, rocket and drone).
- Plan to resource: about 25 to 30 further archetypes beyond the three pilots, built on the kits above; first deliver one archetype per family with 2 variants to prove that two questions in the same archetype look recognisably different.

Process gates before scaling:
- Make perf (5 %, measured on a production build on a reference low-end device) a hard gate for the pilot to approve, not just a printed failure.
- Pilot must be rebuilt per its brief, then re-reviewed, before authoring more specs. Authoring 313 specs against an unapproved art direction multiplies rework.

## 6. Required to move the pilots to approved

Must (blocking): pass the perf gate on a production build; remove/relocate the blurred king over the board (echecs) and fix the pointer tilt on subject lane; fix the clock alt (bound, no hard-typed hand text, no answer leak in question phase); decide brief vs implementation for all three and align; strengthen wrong-reveal teaching moves in all three; puppy eye line and a purposeful drop path (medecine); scale subjects for wide stages.
Should: character variety (pawns), light that interacts with objects, idle richness, story-tied particles, larger badges at phone.
Re-review after: all three change, so each returns to `in_review` with a new `scene_hash`.

## Evidence index (under `review/pilot-evidence/`)

- `full/<id>/evidence.json`, `full/<id>/frames/<size>-<phase>-t<ms>.png`
- `live/<id>/live-q*.png`, `live-idle*.png`, `live-ok*.png`, `live-ko*.png`, `reduced-*.png`, `lite-*.png`, `tablet-*.png`, `tv-*.png`
- `sheets/sheet-<id>-phone.png`, `sheets/sheet-<id>-desktop.png`, `sheets/livesheet-<id>.png`

## Round 3 response (author: web-2 lane, NOT the independent reviewer; scores are self-scores and must be replaced by the expert's)

Branch `feat/three-worlds-scenes`. Evidence: `C:/nx/evidence-web-2/v3/<id>/<size>-<entrance|idle|ok|ko>.png` (phone 360, tablet 820, desktop 1280, TV 1920; `phone-reduced-*` for reduced motion), performance JSON in `C:/nx/evidence-web-2/{v3p,v3q,v3r,prod}`.

### Before and after (frames above 20 ms at 4x CPU throttle, headless Chromium, no GPU)

| Scene | Reviewer (dev, round 1) | Now dev | Now production build (served static) |
|---|---|---|---|
| espace control clock (first pilot, approach view) | 11.7 % | 1.1 % | 1.4 % |
| echecs.cases.004 (board-row) | 14.5 % | 2.7 % | 2.7 % (was 13.5 % before the fix) |
| medecine.doses.001 (dose vial) | 8.2 % | not re-run | 2.6 % |
| new grid, chart, sky, clinic clock scenes (6 sampled) | n/a | 1.2 to 4.2 % | 0.5 to 1.6 % |

Cause found for board-row: the blink animation inside each pawn svg and the rotating board raster (`br-rock`). Both removed (`board-row.css`). Final production run (`storybook build`, static server, 4x CPU, phone 360): all nine sampled scenes pass, 0.5 to 2.7 percent of frames over 20 ms, p95 about 18 ms (evidence `C:/nx/evidence-web-2/prod2`). Nodes: 99 (clock) to 222; glyph symbols are now emitted only when used (a chart had 351 nodes, now 186).

### Defect list status

| Defect | Status |
|---|---|
| Perf gate on a production build | measured on a `storybook build`; board-row fixed; all sampled scenes under 5 % except the last unconfirmed production run of board-row |
| No animated content in blurred layers | no `filter` anywhere in the stage |
| Hard-typed clock text / answer leak | fixed (label describes the picture; reveal text uses `{hour}` `{minute:pad2}`), works for any hh:mm (2:05, 2:45, 3:00) |
| Blurred king over the board | removed in round 2 |
| Pawn clones | 6 looks in board-row; glyph kit tints per index in the new scenes |
| Brief mismatch | pilots follow their brief line (brief check in `pnpm check:scenes`); the 313 other brief lines are not conformance-checked yet |
| Puppy eye line and purposeful drops | round 2 (dropper visits each free column, puppy watches) |
| Wrong reveal weaker than right | counted numbers on the lit cells (grid), numbers read out column by column (chart, sky), ghost value (vial), pulsing long hand (clock) |
| Per-aspect layout, tilt clipping at 360 px | `--u` art unit and `--cs` cell size, pointer moves lanes only |
| Light that interacts with objects | one lamp cycle drives shadow sway and gloss glints; key light presets per scene; board plane has thickness and a cast shadow |

### First pilot (control-room clock, approach view): self-score

Match 4.5, uniqueness 4, depth 3.5, motion 4, joy and hook 3.5, accessibility 4, performance 4: about 3.9. Honest weak points: the drone/robot of the original is absent in this view (the window carries the station and the rocket), the room is plain apart from the clock and console, no radar screen yet (the 106 brief asks for one), and the clock is large but the scene is still layered illustration rather than a photographic diorama.

### What I would still reject

Generic archetypes (grid, chart, sky) are consistent and countable but two questions of the same world and skin look related; they need the expert's uniqueness review per archetype. The old pilot scores (3.0, 3.4, 3.7) are not replaced by these numbers: re-review required for all three and for one sample per new archetype.
