# The technique ladder: from boxes to a film picture

Learned on 2026-12-28 from three projects the user sent (dragon, ship, train; see [KITS.md](KITS.md)). Read this when building or improving any 3D set. This file is enough by itself; file names that begin with `dragon/`, `ship/`, `train/`, `leopard/` or `city/` point into the kits, which are other people's code and are **not in this repository**. Ask the user for the zip only when that exact code is needed.

The user likes to send the steps as prompts, one after another, starting from "Create a three.js scene, vertical 9:16: [MY SCENE]". With a scene filled in, do that step; with [MY SCENE] still in place, ask only for the scene.

**The same steps in our own code, ready to use:** renderer with shadow map, sky light, ambient occlusion (GTAO) and dust `horse/src/r.head.js`; photo PBR surfaces that do not visibly repeat `horse/src/r.load.js`, `r.sets.js`; instanced grass, trees, straw, crowd, rain, sky and wet mud `horse/src/h.outs.js`; procedural relief and the colour table for people `horse/src/world.js`; sea, bubbles and instanced life under water `diver/src/deep.js`; rounded models from code `horse/src/kit.js`. Volumetric beams, raymarched smoke and destruction are not in our films yet: build them from the table.

## Rules of the ladder
1. Step 0 is a plain scene with the final camera: simple boxes, flat colours, `window.seek(t)`, every frame a pure function of time (seeded random numbers, no state carried from the frame before).
2. **The camera and the motion never change afterwards.** A correction is "keep the camera, fix only this".
3. One step at a time, in order. Look at a still after each one, compare it with the still before. What a step must change is in the table; if nothing changed, it does not work yet.
4. Every step is a switch (one function `on(k)` that every part asks), so any step can be drawn alone and a fault is found by switching off.
5. Finish: 1080x1920, 30 fps, **show 4 frames, then wait for the user's word** before the full video.

## The steps
| Step | What the eye must see | How it is done, and where |
|---|---|---|
| Displacement | water has real waves, mountains have ridges | Water: 4 directional waves of different length plus the wake of each body, moved in the vertex shader, normals from finite differences, fading 60-260 m away (`dragon/world.js` `buildWater`). Mountains: ridged multifractal, 7-8 octaves, each weighted by the one before, coordinates rotated per octave (`ridged` in `ship/js/util.js`; `height` in `ship/js/world.js`, `train/js/land.js`). Flat shore: multiply by a smooth step of the distance. |
| Modelling | right proportions, rounded edges, separate parts | `Kit` (`train/js/kit.js`): `box` with rounded edges, `cyl`, `rod` between two points, `sag` for ropes; all parts of one material merged into one mesh. Hull = lofted cross-sections (`hull(u,v)` in `ship/js/ship.js`), rivets, repair plates, torn sheets. Soft bodies = distance field + surface nets (`nets`, `smin` in `dragon/geo.js`), tapered tubes (`sweep`). |
| Instancing | thousands of things, no grid | `InstancedMesh`; try many random places, reject by height, slope and a low-frequency noise so they grow in groups; big ones first, gaps filled with ever smaller ones without overlap (`Floes` in `ship/js/world.js`). Tint per instance in the shader. |
| Normal detail | scales, grain, rivets up close, no repeat | One height function per material in the shader, relief from `dFdx/dFdy` of that height (`dragon/mats.js`, `ship/js/util.js`). Fade it with distance, or it flickers. |
| PBR | metal, leather, wood, skin and water differ | Own roughness and metalness per material, broken by noise; wear in layers: plates of different age, grime at seams, rust that runs down from edges, chips to bare steel. Flat water: mirror camera + Fresnel. ACES tone curve from here on. |
| Shadow map | nothing floats | 4096, soft; the shadow camera is a tight box around the subject and moves with it; `normalBias` .02-.06, `bias` -.0004. |
| Ambient occlusion | dark where things touch, no outlines | 18-24 samples at half size from the depth buffer, two radii, blurred 4x4, strength about .9, weaker on bright pixels and none on the sky. |
| Sky light (HDRI) | time of day, sky in every reflection | A sky shader rendered through `PMREMGenerator`; the same function draws the sky, the light and the haze colour, so they always agree. Dusk: low warm sun against cold blue ambient; then switch on windows and lamps. |
| Slope-masked snow | snow only where it can lie | `smoothstep(.50,.72, N.y + noise)`; same mask for rock, pines, decks, sleepers; snow also changes roughness and hides metal. |
| Fog and beams | far is paler, subject stays clear | Height fog computed in closed form, broken into drifting banks by 6 noise samples; light shafts: 40 steps through the shadow map; lamp beams: march only inside the cone. Colour of the fog = colour of the sky in that direction. |
| Raymarched smoke | billows, bright rim, dark core | 72 steps inside a slab around the plume, tileable 64x64x64 noise texture, 5 steps toward the sun for self-shadow, jitter per pixel, stop when opaque (`mVol` in `ship/js/stage.js`). |
| Particles | drops, spray, snow that belong to the motion | Position = function of birth time and age, so frames can be drawn in any order. Snow: vertex shader, box that wraps round the camera, flakes stretched along the wind, faded near and far. |
| Bloom | only sun, lamps, fire | Threshold above 1 in linear light (.72 soft knee in dragon, 1.1 in ship), strength .3-.4. Text is drawn after it. |
| Destruction | it breaks where the force is | A failure front moves along the path; every piece has its own delay, spin and speed from a seeded hash (`failAge`, `Bridge.update` in `train/js`). Ice: Voronoi cells rebuilt each frame, tilt and slide aside along the hull (`Sheet`). Plus splinters, a dust volume and a camera shake that dies out in .5 s. |
| Colour grading | cool shadows, warm highlights | Split tone, contrast curve, saturation about 1.1-1.2, light vignette, fine grain. Last step; never used to hide a badly lit scene. |

From the leopard and city kits : true motion blur, depth of field, soft shadows and smooth edges all at once by averaging N sub-frames with jittered time, lens, sun and pixel offset (`layer` in `leopard/js/stage.js`); fur = 18 shells over a body carved from a skeleton (`beast.js`); a flat drawn person who keeps facing the camera inside a 3D set and casts a shadow (`Stage.pose/apply`); each grass blade separate and bending; the "layers come alive" reveal with a circle or a wiping bar.

## Which steps for our story films
The people stay 2D ink (standing rule of the user). Sets, props, animals in the distance, sky, water and weather take the ladder: modelling, PBR with photo textures, shadow map, AO, sky light, particles always; fog, bloom and grain very weak, because the user wants clean saturated colours (see ERRORS.md, "painted horse"). Raymarching and destruction only where the story has smoke or something breaks.

Cost without a GPU, full size, last step, measured while another render was running: dragon about 12 s, ship and train about 6-7 s a frame; the first frame 20-35 s because shaders compile. Quick looks at size .33 take 1-8 s. Raymarching, AO and fog run at half size for this reason.
