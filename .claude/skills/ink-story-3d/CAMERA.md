# The 30 camera moves

From the camera guide the user sent on 2026-12-28 ("30 Cinematic Shots", by SAMIR), written down here in our own words and fitted to our films. The guide itself is somebody else's document and is not in this public repository. Use this page whenever a film is planned: the user asked to pick and use the fitting moves without being told ("qaysi biri va qaysi joyda kerak bolsa ozin ishlat"). Which move fits which story beat: [MOTION.md](MOTION.md).

## Rules for every shot
1. One path, one main action, one clear end. No second move "for interest".
2. Three beats: **start** (about 20 % of the shot: we see where we are), **change** (50 %: move and action happen together), **settle** (30 %: hold the result so it can be read). The guide counts 0-2, 2-7 and 7-10 s; our shots last 2-5 s, so use the shares. Even while settling keep a tiny drift: a frozen picture is a fault for this user.
3. Before any shot: a character sheet (front, side, back, expressions, poses, details, colours) and a location sheet (the same place from about eight sides: wide, street level, from below, corner, side street, roof, stairs, from above). Clothes, face, proportions, light and architecture stay the same in every shot.
4. Lens = 35 mm film equivalent. Wide (18-28) for places and speed, 35-40 for people in a place, 50 for attention, 85 for eyes, hands, objects. Move the camera itself; do not zoom.
5. Foreground, middle and background in each frame, so that a move shows depth.
6. Sound comes from the scene: steps, cloth, wind, the object that moves.
7. Check afterwards: hands, feet on the ground, same face, straight walls, no jump in the path.

## The moves
"Ours" = parameters for `rig3` in `horse/src/h.cam.js` (`e` runs 0 to 1 with ease; `d` distance, 1 = the approved still; `y` height in m; angles in degrees; `at` point on screen). **Used** = already worked in the painted-horse film. **Start** = a first value to try, not tested yet.

| # | Move, lens | What the camera does | What the person does (start / change / settle) | Good for | Ours |
|---|---|---|---|---|---|
| 1 | Vertical Arc, 28 | looks straight down, goes forward and swings down 90° to eye level | walks below / reaches the opening / stops, looks up | opening of a film | Start: `el` 80→0. Flat people look wrong from above: show them only from 35° down |
| 2 | Backward Tracking, 35 | moves back at walking speed, full figure from the front | walks to us / glances aside / looks ahead again | somebody walks and thinks | Used 14, 15: `oz` at gait speed |
| 3 | Crane Down, 28 | from high above down to eye level and closer | small figure crosses / slows down / raises the eyes | arrival in a big place | Used 4: `y` 2→0, `tilt` -6→0 |
| 4 | POV, 24 | is the hero's eyes: light bounce, head turns; never his face | walks / a hand touches something / looks up | the viewer is inside | Start: `y` ±.03 at step rhythm, hands as sprites near the lens |
| 5 | Backward Orbit, 35 | retreats, rises and goes round from front to back side | climbs / hand on the rail / reaches the top | climbing, winning | Used 18: `yaw` 17→-3, `y` .25→0; keep under 20° |
| 6 | Dolly In, 50 | comes physically closer, wide to chest size | stands / notices something / eyes narrow | something is noticed | Used 26, 7, 10: `d` 1→.84 |
| 7 | FPV Fly-Through, 18 | flies low through a passage, banks in the corner, catches up | walks / is caught up / glances at us | chase, energy | Start: path along `oz`, `roll` up to 12 in the curve |
| 8 | 360° Arc, 35 | one full circle, same radius and height | stands / looks around / looks ahead | lost, overwhelmed | not with flat people; use an arc of 15-20° |
| 9 | Selfie, 22 | at arm's length, turns away to show the place, comes back | looks into the lens / shows / surprised smile | comic, blogger | Start: `d` .5, `pan` 0→60→0, the arm in the lower corner |
| 10 | Tilt Up, 24 | stands still, looks from the shoes up to the sky | feet step in and stop / raises the head / hold the sky | entrance, size | Used 24: `y` -.62→0, `tilt` -6.5→0 |
| 11 | Side Tracking, 35 | goes alongside, things pass in front | walks fast / runs past a post / slows | running, race | Used 17, 20, 21: `ox` at gait speed |
| 12 | Drone, 24 | high and slanting, glides over and rises | crosses / keeps walking / is tiny | how small he is | Start: `y` 1.5→4, `tilt` -12→-25; the set must be built that far |
| 13 | Static Wide, 35 | stays | empty place / he enters and crosses / stops in a big shadow | loneliness, a joke with a pause | `d` 1→.98: never quite still |
| 14 | Extreme Close-Up, 85 | a very small push to the eyes | calm / eyes follow something / brows tighten, look jumps | realisation | Used 16: `d` 1.02→.57, `c` .7, starts after the trigger |
| 15 | Dolly Out, 50 | goes back from the chest or an object to the full place | busy with a thing / puts it down, rises / looks at the place | "and this is the real situation" | Used 1, 25: `d` .60→1 |
| 16 | Pan Reveal, 40 | stands, turns from a thing to the person | detail / person looks at it / turns to us | detail first, then who | Used 9: small `x` -.07→.05; Start: `pan` 20→0 |
| 17 | Tilt Down, 28 | stands, from the sky down to the ground | sky alone / he comes in / looks up | threat from above | Used 12: `tilt` 4→0 |
| 18 | Foreground Slider, 35 | short straight slide out from behind a pillar | hidden / seen, busy with himself / leaves | secret, depth | Used 3, 13: `x` -.16→.14 |
| 19 | Over the Shoulder, 50 | slow push from behind one shoulder, which stays in front | faces the place / raises a hand / one step ahead | two people, a view | Start: `d` 1→.88, a back sprite at the edge, out of focus |
| 20 | Rear Follow, 35 | right behind him at shoulder height, same distance | enters a lane / round the corner / slows, the place opens | into the unknown | Start: `oz` at gait speed, back view of the walk |
| 21 | Dutch Angle, 35 | tilted 20° all the time, small push | looks / a careful step / stops, steadies himself | something is wrong | Used 23: `roll` 8 is enough for our pictures |
| 22 | Whip Pan, 28 | slow turn, then one very fast swing, stops at once | a thing rattles / he jumps aside / hold his face | surprise, link of two places | Used 2, 19, 20: `pan` -14→0 in .22 s, `mb:1` |
| 23 | Rack Focus, 85 | stays; sharpness goes from the near thing to the person | thing is sharp / he notices it / thinks | thing and person belong together | Start: `foc` .5→1, `dof` 3; two clearly different depths |
| 24 | Pedestal Up, 35 | rises straight up, without tilting | leans / the view opens behind / straightens | what lies behind | Used 6: `y` -.35→0 |
| 25 | Overhead Spiral, 28 | comes down in one turn from above | stands / turns slowly / stops with the camera | dizzy, decision | Start: `el` 40→8, `yaw` 20→0; no full turn with flat people |
| 26 | Reflection Reveal, 50 | low over a puddle, then up to the real person | ripples / steps beside it / looks at the sky | rain, two faces | Used 24: low start over wet ground, `mirrorFloor` |
| 27 | Insert, 85 | close, glides a little along the hand | hand comes in / feels the thing / goes away | proof | Used 11: `d` 1→.67; keep part of the face |
| 28 | Silhouette, 40 | wide side view, soft drift, bright opening behind | enters the shadow / walks to the light / stops, clear outline | loneliness, last picture | Start: bright back wall, people darkened only here |
| 29 | Push-Through, 32 | glides through a dark doorway into the light | doorway / he turns to the light / medium wide picture | a new world | Start: `d` 1.4→1, door frame in front; never through a wall. Used 8 the other way round |
| 30 | Walk-Away, 40 | centred behind him, follows more slowly than he walks | stands with his back / walks / is small under the sky | the end | Start: `oz` at half gait speed |

## When the user makes shots with an AI video model
The same page gives the prompt. One prompt per shot, in this order: length and format; style; "keep the face, clothes and place of the reference pictures"; SCENE (one line); CAMERA (lens, start, path, end); ACTION with the three times; SOUND (only sounds of the scene); what must not happen (cuts, extra or doubled people, changing face, bent buildings, floating feet, text). Attach the character sheet and the location sheet as references, not as the first frame. If a take fails, make the motion simpler and try again. Ask before spending credits.
