# Camera moves, skeletal animation, effects

Asked for by the user on 2026-12-28 while the "painted horse" film was being made ("Kamera xarakatlarin organ ... kerak bolsa ozin ishlat", "Skillga saqla"). The code in `motion/src/` comes from that film. It is a set of modules, not a project that runs alone: `r.head.js`/`r.end.js` are the renderer, `h.*.js` need the scene functions of the film they are added to.

## Choosing a camera move
Choose by what the sentence does, not for variety. One move per shot, one main action, a clear end. If a reference video must be matched one to one, its own camera comes first; use a move from the table only where it tells the beat better, and say so to the user.

| The beat | Move | Horse film (picture) |
|---|---|---|
| Hook: a detail, then what it means | Dolly Out from the hand to the full view | 1 brush, then horse |
| "And here is the other one" | Whip Pan that lands on it | 2 slow horse, 20, 23 |
| Calm place with depth | Foreground Slider behind a rail, pillar, branch | 3 grazing |
| Arriving in a big place | Crane Down | 4 market |
| One thing is the point | Dolly In | 26 odds board, 10 ticket |
| A deal, two people | slow Arc of 10-15 degrees | 5 sale |
| Work done, time has passed | Pedestal Up from the objects to the person | 6 paint tins |
| Comic symmetry | centred Dolly In | 7 two horses |
| Coming outside | pull back through a doorway | 8 stable boy |
| Two people, one reacts | Pan from one to the other | 9 bookmaker |
| Proof in a hand | Insert: push to the hand, keep the face half in frame | 11 brown palm |
| Threat from above | Tilt Down from the sky to the person | 12 storm |
| Something is wrong or silly | Slider ending in a 7-9 degree Dutch roll | 13 gate, 23 judge |
| Running towards us | Backward Tracking | 14, 15 |
| Realisation | Extreme Close-Up push after the trigger, not before | 16 rain drop |
| Running across | Side Tracking at the speed of the runner | 17, 20, 21 |
| Winning | Backward Orbit, 15-20 degrees | 18 tape |
| Late, quiet entrance | start low on the ground or puddle, Tilt Up | 24 last horse |
| End | Dolly Out with a small crane, whole stage at the end | 25 prize |

Others for new films: point of view (hands in frame, no face), selfie, FPV through a passage, drone rise, rack focus (needs two clearly different depths), overhead spiral, silhouette in a bright opening, walk-away on the centre line. A full 360 orbit does not work with flat sprites: keep arcs under about 20 degrees.

## Rules that kept the moves clean (`h.cam.js`)
- The approved still is the anchor: a move starts or ends on it and never goes wider, because the set is built only that far. Check the first frame of every pan: outside the set there is black.
- `rig3` takes `d` distance, `at` subject on screen, `c` how far it is brought to the middle, `yaw`/`el` orbit, `x`/`y` slide, `pan`/`tilt`/`roll`. Actors are placed with the camera of the still, not with the moving one.
- `FL_` mixes a linear part into the ease, plus a 1 cm drift: the camera never stands still, which the user reads as a frozen video.
- Tracking: `OX`/`OZ` carry camera, actors, light and dust together; the set passes by. Speed comes from the gait: `gspeed(gait, size)`, so hooves do not slide.
- Whip pan: 0.4 s, blur vector `uMb` from the true pan speed. No blur in other moves.
- After an insert keep `d` at .65 or more, otherwise a cut-off body fills the frame.

## Skeleton (`skel.js`, `horse.js`, `char.js`)
People stay 2D ink. Bones move the drawing: horse = root, pelvis, chest, neck, head, tail chain, legs solved to planted hooves; person = pelvis, spine bend, shoulders, neck, two-bone arms and legs. The trunk is skinned between pelvis and chest, so saddle, number and coat pattern follow.
- Gallop: hind pair lands, stretch, fore pair carries, gathered in the air; one cycle .50 s. Walk 1.12 s.
- Follow-through: every later bone repeats the earlier one with a delay (tail, neck, head last).
- Rider: hips on the saddle, spine takes the shock, head last, hands on the rein point.
- `SKD.a` shows the bones; `slide()` measures hoof sliding, it must be 0.
- Hat tops can be cut by the sprite canvas when the body rises: lower `lg` a little.

## Effects (`r.head.js`, `r.end.js`, `h.fx.js`)
- GTAO in 4 slices plus a contact shadow ray-marched in the depth buffer: feet and objects sit on the ground.
- Volumetric light, 28 steps through the shadow map. Keep it very weak: the first version bleached the colours the user wants saturated.
- Particles are functions of time: `motes`, `kick` (hoof landings), `drips`.
- Film grain about 3 percent, a small warm halo. More grain makes the picture look dirty.
- Every random value is seeded and nothing depends on the previous frame, so frames can be rendered by several workers in any order.
