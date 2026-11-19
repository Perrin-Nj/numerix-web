# Animation review, round 2 (independent)

Reviewer: independent animation expert, not the author. Branch `feat/three-worlds-scenes` at 2561a06, worktree read only. Date 2026-11-19.
Evidence: `review/evidence-round2/` (22 JPEG, 2 MB). No git commit made.

## Method and honest limits

- Own Storybook config outside the worktree (`C:/nx/rev/.storybook`, junction to the worktree node_modules, one story `rev/Seed` that routes any of the 343 seed questions through `routeQuestion`, so no worktree file was touched). Dev server for the first captures, then a `storybook build` served statically for the rest and for performance.
- Playwright, one browser at a time, one context at a time, closed after each scene; stage box 360 px wide and about 251 px high (the Review story size, `clamp(120px, 34svh, 420px)`), plus tablet 820, desktop 1280, TV 1920 for the clock pilot. Frames are deterministic (animations paused and seeked, as in `scripts/play-scenes.mjs`). Reduced motion and lite tier on 2 scenes each.
- Machine was short of RAM for long stretches; the dev server was slow, so the sample is smaller than the brief asked: **5 pilot scenes + 32 sampled seed questions + 4 uncovered = 41 scenes looked at frame by frame**, 7 scenes timed. I did not reach 40 *other* scenes; 32 sampled across all 10 non-pilot archetypes.
- **Build caveat (not counted as a scene defect).** In my static production Storybook the CSS property `translate` was dropped from rules such as `.bd-plane` (verified in the built `board-*.css`: `.bd-plane{...top:56%;left:50%;transform:rotateX(14deg)}` has no `translate: -50% -50%`). Result in that build: every grid board and mat is shifted right and down and clipped at 360 px (`v-check.jpg`, `s-grid2.jpg`, `s-m2.jpg`, `s-m3.jpg`). In the dev server the same boards are centred (`s-grid1.jpg`). I cannot tell whether this is my config or the real pipeline. **The author must verify with a real `next build` frame at 360 px; if `translate` is lost there, every grid, mat and star-grid scene (127 questions) is broken in production.** Everything below that says "clipped" is on that unverified basis and I list it as a risk, not a defect, except where noted.

## Scores (1 to 5)

Match / Uniqueness / Depth and craft / Motion / Joy and hook / Accessibility / Performance

| Scene | Match | Uniq | Depth | Motion | Joy | A11y | Perf | Avg | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| (a) control-room clock pilot (`espace.horloge.pilot-approach`, 2:05) | 2.5 | 2 | 2.5 | 2.5 | 2 | 3 | 4.5 | 2.7 | rejected |
| espace.horloge.106 docked (2:45) | 2 | 2 | 2.5 | 2 | 2 | 3 | 4.5 | 2.6 | rejected |
| (b) echecs.cases.004 board row | 4 | 3.5 | 3 | 3.5 | 3 | 4 | 4.5 | 3.6 | rejected (close) |
| (b) medecine.doses.001 dose vial | 4 | 3.5 | 3.5 | 3.5 | 3.5 | 4 | 4.5 | 3.8 | approved with changes |
| (b) espace.horloge.001 (control-clock, day pad) | 3 | 2 | 3 | 3 | 3 | 3 | 4.5 | 3.1 | rejected |

### (a) Control-room clock: why it is still rejected

Owner bar: control room, big readable clock for any hh:mm, window with the station, cargo rocket gliding in and docking, dock lights. Frames: `pilot-approach-phone/tablet/desktop.jpg`, `pilot-approach-tv-idle.jpg`.

What works: the question is no longer only a clock; the hands are correct for 2:05 (and 2:45, 3:00 in other ids), the reveal text and label bind the time, the rocket does glide in with a lit flame (t1200 to t3000), good bind and good performance.

Defects:
1. **No docking.** The rocket stops mid-window next to a tiny station icon and its flame stays lit; at the reveal it only hops sideways a little. The brief ("gliding in and docking") is not shown. `control-clock.css` `.ck-cargo` (lines about 106 to 125) ends the glide in open space; the station never gets a docking arm or port and the cargo never meets it. Change: station larger, a dock port in the window, rocket ends aligned with the port, flame off, clamps close.
2. **Dock lights absent in the picture.** The "dock lights" are six console dots at the bottom strip (`.ck-console`, `control-clock.tsx:83-87`), not on the station. At the right answer nothing turns green near the dock. Put the lights on the dock and drive them from `[data-phase]`.
3. **The room is a blank navy wall.** One clock, one window, a dotted strip. No radar, desk, chair, technician, monitor, no depth cue other than a soft gradient. At TV width (`pilot-approach-tv-idle.jpg`) the picture occupies the middle third and the left and right thirds are empty wall: `--sx` spreads nothing. Phone: the clock is 39 percent of the width, not "huge".
4. **Craft glitches on the clock face.** Numeral 8 is greyed in idle frames (t3000), "11" and "12" collide, the hour hand and "1" overlap (`ClockFace`, `kit/espace.tsx`). The wrong-answer reveal shows two white tiles with digits that cannot be read as a time (`ck-tag`, `control-clock.tsx:101-106`).
5. **Planet is a flat blue disc; station is clip-art.** No light on the hull, no parallax visible between the sky lane and the clock lane.
6. **Joy.** No character anywhere in the scene. Nothing a six year old wants to wave at. A tiny astronaut at the console or a cheering drone would help.

Interaction with FR-007: the owner's text only exists as a fixture (`fixtures/espace-clock.ts`); **no seed question routes to the approach view** (the regex `s.approche|approach` in `route.ts:64` matches none of the 97 espace questions). The owner's failure example is fixed only for one hand-written id.

### (b) The three original pilots

- **echecs.cases.004** (`echecs.cases.004-phone.jpg`): good picture of the story: six pawn characters, two free glowing squares, flags and numbers 1 and 2 at the reveal, label states the quantities ("6 pions ... il y en a 2"). Weak: the row is small on a big warm wall (about 30 percent of the stage is board), pawns are dark blobs with similar faces, croissant and cup are decoration, step-back on the wrong reveal is subtle (t3500 frame, pawn leaning). Idle life is only a slight breathe. Rejected at 3.6; fix: bigger board (`--u`, `board-row.tsx`), brighter pawn palette, a visible walk-in for the free squares.
- **medecine.doses.001** (`medecine.doses.001-phone.jpg`): the best scene in the branch. Puppy with an eye line, vial marked up to 20 with 12 drops, thought cloud hook, golden drops drop in at the reveal and a badge 8, wrong reveal shows a ghost 32. Defects: the dropper is static above the vial in every frame I took (the brief says it visits each free column; I saw no visit at t300 to t3500), puppy mood change is small. Approved with changes: dropper motion, a happier puppy hop.
- **espace.horloge.001** (day pad variant): same layout as the control-room pilot with a rocket on a pad, a tower and a drone. Match 3 (it shows one rocket, the story names one rocket in the first one; see 101 to 105 below for the counts), unique only by hour. Rejected.

## Sample of 32 seed questions

Archetype counts per the author: grid-board 73, piece-bars 44, mat-grid 48, shelf-chart 43, clinic-clock 15, control-clock 8, star-grid 6, star-chart 5, sky-count 61, board-row 1, dose-vial 3. All rejected unless noted. Evidence file in brackets.

**Verdict rule:** a scene is rejected when the picture does not show the story's named objects at the stated counts (FR-007), regardless of polish.

### echecs (12)

| Id | What a child sees | Defects | Verdict |
|---|---|---|---|
| echecs.cases.001 (g1) | purple room, 4x4 board with one pawn, a pawn mascot at the left; reveal highlights column and numbers 1,2,3 | match OK (pawn, column 3); mascot is a bystander; same room in every grid scene [s-grid1] | rejected (3.0), nearest to acceptable |
| echecs.cases.011 (g2) | same room, 6x4 board with 4 pawns on row 4 | story says "pièces", all are pawns; no ordering shown [s-grid1] | rejected |
| echecs.motifs.001 | board row of alternating squares, 2nd highlighted green | in my static build the row is cut off; no "starts with black" cue; same room [s-grid2] | rejected |
| echecs.motifs.011 | 3 pawns in a tray | story is "link each pattern to its rule": no patterns, no rules [s-grid2] | rejected |
| echecs.motifs.020 (g4) | row of 5 pieces | story is pion, pion, cavalier x3 repeated, 13 pieces: picture shows 5 pawns/bishops, no pattern, no 13 [s-ech3] | rejected |
| echecs.parcours.006 | one pawn on a 3x? board | "from row 2 to row 3" not shown, no arrow, same room [s-grid2] | rejected |
| echecs.parcours.014 (g2) | two big pawns labelled 18 and 21 in frames | story: rook slid 18 squares then 21 more; shows two pawns, not a rook, no board, no path [s-ech3] | rejected |
| echecs.partie.011 (g3) | 5x4 grid of 20 pawns | story "4 rows of 5 pawns, Noah says 25": 20 pawns correct count, but no rows grouping, no 25 claim [s-grid2, v-check] | rejected |
| echecs.partie.015 (g4) | 12 small pawns and "8" label with pawns | "8 tables of 12 players": shows 12 and 8 as separate groups, not 8x12; unreadable overlap with the shelf and window [s-ech3] | rejected |
| echecs.contour.004 (g3) | grid of pawns | story is a rectangle perimeter in unit squares: pawns instead of squares and outline [s-ech3] | rejected |
| echecs.tournoi.002 (g4) | one huge pawn labelled "29 chaises" and 6 pawns "par rangée" | no chairs anywhere; 29 is one pawn, not 29 chairs; 4 rows of 6 + 5 not shown [s-ech4] | rejected |
| echecs.valeurs.008 (g2) | 12 pawns "total", 3 rooks "tour perdue" | one rook of 5 points is lost: 3 rooks shown, "5" above [s-ech4] | rejected |

### medecine (10)

| Id | What a child sees | Defects | Verdict |
|---|---|---|---|
| medecine.doses.009 | tray with 3 coloured slots and a puppy | "three puppies take drops from a full 30 vial": 1 puppy, no vial, no drops, no 30 [s-m2] | rejected |
| medecine.pansements.003 (g3) | tall grid of tiny bandages and a tiny puppy | story: 8 bags of 4; 32 shown as 8 rows of 4 (label says 4 columns, 8 rows, 32 elements: right count), but no bags and the puppy is a speck [s-m2] | rejected (counts right) |
| medecine.poids.009 | 3 grey kittens in a tray | 3 kittens right; "500 g each" not shown; unrelated puppy mascot [s-m2] | rejected |
| medecine.doses.012 (g2) | two big water drops labelled 48 and 31 | "two vials of drops": no vial; one drop for 48 [s-m3] | rejected |
| medecine.dossier.009 (g2) | one empty tile "lundi 18" | 18 patients: nothing drawn; the second day (7 fewer) is missing [s-m3] | rejected |
| medecine.poids.015 (g3) | three tiny padlock-like icons | "3 bags of 19 kg": no bags, no weight [s-m3] | rejected |
| medecine.registre.006 (g1) | 2 rows of dog faces | clipped at the right edge in my build; "register of two days" not shown [s-m3] | rejected |
| medecine.peluches.002 (g1) | two thin rows of orange pills | "8 bandages in the box, add 6": no box, rows too small to count on a phone [s-m6] | rejected |
| medecine.horaire.001 (g2) | the SAME control-room scene: console dots, tower, drone, a dog on a pad | story is a waiting-room clock; a launch tower and a drone contradict the setting [s-m6] | rejected |
| medecine.doses.003 | puppy with vial 30/14, ghost 44 at the miss | story says a cat; the router builds a dog (the gate correctly lists it as uncovered) [s-m5] | n/a, uncovered |

### espace (10)

| Id | What a child sees | Defects | Verdict |
|---|---|---|---|
| espace.horloge.105 (g2) | day pad, one rocket | "four rockets wait in line": one rocket [s-m1] | rejected |
| espace.horloge.103 (g1) | same scene, one rocket | "three rockets" [s-m5] | rejected |
| espace.horloge.109 | same scene | "refuel rocket arrives": nothing arrives [s-m5] | rejected |
| espace.mission.105 | same clock room | story names an astronaut (gate lists it uncovered) [s-m5] | n/a, uncovered |
| espace.etoiles.103 (g1) | 4 stars and 10 stars in two bubbles | "4 packs of 10 stars": picture shows 4 and 10, relation lost; number "10" is hidden behind a bar; station overlaps [s-m1] | rejected |
| espace.equipage.103 (g1) | 8 stars and 5 stars | "8 space suits, 5 more": stars, not suits [s-m1] | rejected |
| espace.fusee.102 (g2) | 12 stars and 5 stars | "12 people, 5 go out": stars, not people; "12" label under a bar [s-m4] | rejected |
| espace.constellations.110 (g3) | 1, 2, 4 stars | sequence 1,2,4,7,11 is shown as 3 groups only [s-m4] | rejected |
| espace.orbites.110 (g4) | 9, 8, 15 stars | "9 rows of 8 panels, 15 broken": stars, wrong relation, the 15 cluster overlaps the window [s-m4] | rejected |
| espace.carte.101 (g1) | 3-cell strip with stars and a robot | story is greenhouse, lab, dock with a direction question: no places drawn [s-m6] | rejected |

### Uncovered questions: what a child sees (36)

Frames [s-unc]. In the question phase the stage returns nothing: the child sees only the story text, and for numberline questions the old flat row of numbers (`5 10 15 20`, `0 8`), with no picture. These are not scene-less by accident: the router returns `skip` with a reason, which is honest, but the play screen then has the old non-scene look inside a world that otherwise has scenes.

| Group | Ids | Child sees |
|---|---|---|
| number lines | echecs.partie.007,012,013; medecine.doses.004,005,008; medecine.horaire.005,008; medecine.bonds.002,004; espace.decompte.103,105; espace.distances.102,106 (15) | text + flat number row |
| grids over 60 | echecs.partie.006,010; medecine.rations.004; medecine.tapis.006,007 (5) | text (+ old grid) |
| text, no number | espace.fusee.103,105,106,108,109; espace.horloge.108; espace.distances.101,103,104,105 (10) | text only |
| other | echecs.combinaisons.001 (dice); medecine.doses.002,003 (cat, box); medecine.doses.007; espace.mission.105 (astronaut); espace.distances.107,109 (en binding) (7) | old visual or text |

(The `espace.distances.107/109` skips are English-only binding failures: "no number at index 2" in the en text: a content bug, not an archetype gap.)

## Archetype uniqueness: are grid, chart and text-only scenes different per question?

No. Within a world the room is identical: echecs is always the purple room with one window and the same bystander pawn; medecine is always the same mint clinic with a shelf and a puppy; espace is always the same navy cabin with the same station icon and blue disc. What changes per question is a few numbers of tokens, a camera preset, a light preset (`route.ts:50-57`), and a tint. The setting object a story names (chairs, bags, rooks, patients, rockets in line, suits) is not drawn; the nearest glyph is used (pawn, drop, star, padlock). Of the 32 sampled seed questions I judge **0 approved**. Eleven of them (4 clocks, 3 star-count, 4 bar-chart) are recognisable clones of each other with different numbers.

Count fidelity is the one real strength: where the question gives a grid or a count the number of drawn items equals the bound number (20 pawns for 5x4, 32 bandages for 8x4, 6 pawns + 2 free for cases.004). Relations (n groups of m, "more than", "remaining", sequences, perimeters) are mostly lost: the router puts the two numbers side by side.

## Accessibility

- Labels: pilots have good labels with quantities ("6 pions ... 2"; "12 gouttes ... 8 gouttes qui manquent"). Router labels are weak and sometimes wrong in French: "Un tableau de 1 lignes", "Un graphique de 1 colonnes, chaque colonne est une pile de personnages", "Des groupes d'objets dans l'espace : 4, 10." (no nouns, no relation). `route.ts:90-110` and `:124`. Fix: build the alt from the question's own nouns and numbers, and fix plurals.
- Reduced motion: still image carries the quantities (the 8 badge on the dose vial, numbers on the grid). Pass. No replay button in reduced motion: ok.
- Flashing: slowest repeats checked in the 7 timed scenes, fastest cycle 0.71 Hz, well under 3 Hz. Pass.
- Contrast: white title text over the pale medecine wall ("Gouttes", "Patients", "Sacs", chart row labels "flacon 1") is under 3:1 (`s-m3.jpg`); chart count labels sit under a decorative bar in space scenes ("10", "12" are cut by the bar). Fail on those two.
- Lite tier: all props and counts kept, canvas off: pass for the two scenes checked.
- Replay button overlaps the board on a 360 px stage (`.nx-replay` over grid cells), a touch-target conflict.

## Performance (production static build, 4x CPU, phone 360, headless, no GPU)

Two runs each, best kept; stage over 20 ms frame share, p95 frame time, nodes, layers, svg count (evidence `perf-prod-4x.json` holds the raw last batch).

| Scene | over 20 ms | p95 | nodes | layers | svg |
|---|---|---|---|---|---|
| espace.horloge.pilot-approach | 0.7 % | 18.0 | 99 | 4 | 3 |
| echecs.cases.004 | 0.9 % | 18.1 | 221 | 4 | 12 |
| medecine.doses.001 | 0.9 % | 18.1 | 222 | 3 | 28 |
| echecs.partie.011 | 2.2 % | 18.3 | 113 | 2 | 22 |
| medecine.pansements.003 | 1.1 % | 18.1 | 139 | 2 | 34 |
| espace.etoiles.103 | 1.0 % | 18.1 | 91 | 2 | 16 |
| echecs.tournoi.002 | 0.7 % | 18.0 | 80 | 2 | 9 |

All under 5 percent and under 250 nodes and 8 layers: **the author's performance claim is confirmed**. Note: p50 16.7 ms means a 60 Hz frame and the rig is cheap because the generic scenes are mostly flat. The honest reading is that performance is good partly because the scenes are shallow (2 layers). Adding the depth the owner asks for will need re-measurement. Chunk sizes: not re-measured (`check:scenes` budget reported by the author, trusted).

## Overall verdict

**The archetype system is a good engine and the wrong art direction. It can carry 343 questions technically; it cannot yet carry them visually. Rejected as the delivery for the owner bar. Round 2: not approved.**

What is good: spec binding, the story-objects gate, honest skips, performance, reduced motion and lite tiers, count fidelity, and two scenes (dose vial, board row) close to the bar.

What is missing:

1. **A setting and object layer driven by the story, not the family.** The router picks the room by world. It must pick a set (club room, tournament hall, clinic ward, waiting room, bandage cabinet, scale room, launch tower, control room, greenhouse, airlock) and draw the named objects (chairs, bags, rooks, rockets in line, suits, patients). The `objects.ts` gate lists names the stage can draw, but the kit has 30 glyphs for about 150 distinct nouns, so the router substitutes pawn, drop or star. Make the gate stricter: a noun that falls back to a substitute glyph is a failure, not a pass (`doses.003`, `equipage.103`, `fusee.102`, `tournoi.002` currently pass or nearly pass with a wrong object).
2. **New archetypes**: `group-by` (n groups of m, with brackets, 8 x 12, 4 packs of 10), `compare-take` (remaining, more than, subtraction: pieces leave or arrive), `hop-line` (number lines, skip counting, sequences, durations; 15 uncovered questions plus every pattern question), `perimeter-grid` (unit squares), `order-cards` (sort into order), `scale` (weights and bags), `queue/line` for "N rockets in line", `dice/combinations`, and a `docking` clock view.
3. **Art direction**: three to five distinct rooms per world with a light key, a named hero object per question, a character that reacts. Today the same bystander mascot sits in every scene of a world and watches nothing.
4. **Motion rules** (not just a library): the hook must move the eye to the key quantity (a hand hops to the counted group, the dropper visits, the rocket docks). Several scenes have no motion at the question phase beyond camera drift; the reveal on `partie.015`, `fusee.102` is nearly the same frame as the question.
5. **Alt generation** from the question's nouns and numbers.
6. **Production CSS check** (the `translate` loss above).
7. **Clock family**: seed id and regex for views, one rocket per count named in the story ("four rockets in line"), dock view with real docking.

### Questions that will still need hand work (realistic)

About 36 uncovered + about 90 covered-but-wrong ones, roughly **120 to 130 of 343** need a hand-written or newly-routed scene:

- the 36 uncovered (15 number lines, 5 oversize grids, 10 text-only, 6 others);
- every clock question naming several rockets (horloge.102, 103, 105), a docking, or an astronaut (about 10);
- every word problem whose objects are not pawn, drop, star or bandage: chairs, bags, patients, rooks, players, suits, panels, people (about 45 in echecs, 35 in medecine, 40 in espace sky-count);
- patterns and sequences (motifs, constellations, orbites: about 20);
- perimeter, order, link-the-pairs, true/false claims (about 15).

I estimate that after the new archetypes above, 60 to 70 percent of the covered set can stay generic; the rest needs hand work per question.

## Scores summary

- Approved: 0 of 5 pilot scenes outright (doses.001 approved with changes); 0 of 32 sampled seed questions; 0 of 4 uncovered (not applicable).
- Rejected: control-room clock pilot, clock 106, cases.004 (close), horloge.001, and the 32 sampled seed scenes.
- Counts: sampled 32 (echecs 12, medecine 10, espace 10); archetypes covered: all 11; uncovered looked at: 4 frames plus the 36 listed from the coverage run (`cov.json`, 307 of 343 confirmed: echecs 118/124, medecine 109/122, espace 80/97).

## Housekeeping

Storybook dev (6400) and static (6401) servers stopped by PID, build outputs and temporary frame folders deleted; the junction in the scratch folder removed. No file in the worktree changed except this review and `evidence-round2/`.
