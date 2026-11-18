# Animation review record: pilot scenes (T055), round 2

Author: web-2 agent. Reviewer: the independent animation expert (round 1 verdict: all three rejected, see `pilot-animation-review.md`). The author never approves. Status of all three is `in_review` after this rework (the specs changed, so their `scene_hash` changed).

Evidence round 2: `review/evidence-v2/<id>/evidence.json` plus key frames (phone question, right, gentle miss, tablet, desktop, TV, short window), `review/evidence-v2/before-after-phone.png` (round 1 on top, round 2 below), full frame sequences for 5 viewports at `C:/nx/evidence-web-2-prod/<id>/` (frames, contact.html). Measured on a PRODUCTION Storybook build (`storybook build`, served statically) at 4x CPU throttle with the script's own rAF frame meter.

| question id | signature | author | reviewer | status | notes |
|---|---|---|---|---|---|
| espace.horloge.001 | espace.control-clock/clock+rocket+drone//rise/window-morning/plume-curl/chime-rocket/check-hands | web-2 | | in_review | brief `espace.horloge.101` in scene-briefs/espace.md (the 3:00 clock; question ids were renumbered in the briefs) |
| echecs.cases.004 | echecs.board-row/board+pawn/pawns:row/dolly-in/ceiling-lamp/breathe-gaps/flags-pop/step-back-count | web-2 | | in_review | brief `echecs.cases.004` (club room, snow window, soft overhead lamp) |
| medecine.doses.001 | medecine.dose-vial/puppy+dropper+drops+vial/slots:vial+drops:vial/rise/pastel-evening/thought-cloud/fill-hop/ghost-sum | web-2 | | in_review | brief `medecine.doses.001` (pastel evening, exam table, ghost tag 32 fades, vial not refilled on a wrong answer) |

## Defects of round 1 and what changed

| Reviewer finding | Fix | Evidence |
|---|---|---|
| Perf gate failed: 14.5, 8.2, 11.7 percent frames over 20 ms | No filter anywhere, no animation inside a lane or a stage-sized SVG, characters rebuilt from promoted layers (HTML boxes), breathing on wrapper boxes, canvas only for the reveal and asleep otherwise, own frame meter in the script (the old meter read the scene clock, which sleeps). Production build: 0.7, 1.9, 1.9 percent. Dev: 0.8, 1.1, 2.8 | evidence.json `perf.over20`, `checks` all true |
| All three ignored their briefs | Rebuilt to the current briefs; keywords of each brief line are stored in `spec.brief` and checked, brief numbers must equal the bound numbers (`pnpm check:scenes`) | `brief.test.ts`, 3 tests |
| Clock label hard-typed hand text and leaked the hour | Label describes the picture only; reveal text uses bound `{hour}` and `{minute:pad2}`; the clock draws any hh:mm (unit test 9:30) | `scene-stage.test.ts` |
| Pointer tilt rotated the subject and clipped at 360 | Tilt removed; the pointer slides lanes by their own factor, the subject lane stays | `rig.css`, `SceneStage.tsx` |
| Blurred king over the counted pawns | Foreground bokeh props removed; the only foreground is a lamp at the top edge | `board-row.tsx` |
| Pawns were clones, board tiny on wide stages | 6 distinct pawn looks (colour, accessory, glasses, brows, eye size, blink period), board 94 art units wide, per-aspect art unit and x spread, table dressing on tall layouts | frames |
| Puppy never looked at the dropper, drops crossed the tray diagonally | Dropper visits the column of each missing drop, drops fall straight down their own column, the puppy's eyes follow the dropper path (generated keyframes), mood changes after the last drop | `dose-vial.tsx` |
| Wrong reveals invisible (2 px nod) | Pawns step back 4 units one by one with a counting light 1, 2, last pawn tilts its head; ghost tag 32 beside the vial then fades; the long hand widens and pulses, the short hand's numeral is ringed, two tag icons pulse in turn | ko frames |
| Weak hooks | breathing free squares, thought cloud with a blank drop, steam plume curling toward the clock plus hands winding | question frames |

## Honest self-scores (author, 1 to 5; the expert decides)

| Scene | Match | Uniqueness | Depth and craft | Motion | Joy and hook | A11y | Perf | Average |
|---|---|---|---|---|---|---|---|---|
| espace.horloge.001 | 4.5 | 5 | 4 | 4 | 4 | 4.5 | 5 | 4.4 |
| echecs.cases.004 | 4.5 | 4 | 3.5 | 4 | 4 | 4.5 | 5 | 4.2 |
| medecine.doses.001 | 4 | 4.5 | 4 | 4.5 | 4 | 4.5 | 5 | 4.4 |

## Known weak points (to be judged, not hidden)

- Wide stages (4:1 and wider) are height limited, so the subject is small there (the brief objects spread by x but not by size). Phone, tablet and a 2:1 stage are the strong layouts.
- The dose vial is a squat 5 by 4 vial with marks every 5, not the tall 20 mark vial of the brief wording; the puppy sits on a small exam table as asked.
- Light is a set of presets plus one synchronised shadow and glint cycle, not a ray-traced light. Pieces have rim highlights painted in, they do not recolour as the lamp moves.
- Not measured: a real mid Android phone, Safari iOS, Firefox, the in-app StoryScreen with a live API (no `scene` field is served yet).
