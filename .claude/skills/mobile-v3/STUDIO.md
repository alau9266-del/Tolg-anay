# Mobile studio

The portable Python cast is original. All assets are generated in memory. No private HTML, WebGL, Blender or external pack is needed. The private desktop library belongs on the owner's device only. Do not claim the Python cast is identical to a desktop reference.

## Character scene

Preserve a round ivory face with subtle violet shading, small ink eyes, directional eyebrows, a tapered tailored coat, fine curved dark limbs, gloves and shaped boots. Keep the actor legible against modeled surroundings. Vary headwear, body width, facial hair, seams, buttons, pockets and cloth patterns. Favor individual poses. Do not replace this cast with block figures. Use a reference supplied by the owner to guide framing, timing and lighting.

For grounding use light.floor_light(img,r,feet,lamps,level=0) before actors. Each foot or prop anchor is an (x,z,radius) triple. Each lamp floor point is (x,z). The receiver must be a horizontal plane. This is an approximate soft shadow. After grading call light.halos(img,r,lightPositions) with visible world XYZ light centers. Match colors, warm pools, depth falloff and prop scale across cuts. Check silhouettes, ankles and the text band after every camera move.

Use scripts/platform_scene.py as a runnable example. Inspect studio.CAST before choosing the closest character. For a new outfit assign CAST['id'] to a tuple of coat and accent hex colors without #, a reserved legacy color, a hat style and an accessory. Keep the same tuple across shots. Hat styles include cap, hard, hair, beret, knit, band, brim and chef. Choose glasses, goggles, cross or scarf.

- Cast keys are pilot, ranger, medic, sailor, engineer, chef, artist, detective, reporter, farmer, skier, guide, scholar, courier, mechanic and traveller.
- Faces are calm, happy, sad, angry, shock, fear, sleep, talk, wink and proud.
- Actions are idle, wave, walk, run, point, cheer, crouch and reach.
- In layers(img,r,u,t,grey) call studio.actors(img,r,cast,t,grey). Each cast entry is a dict with name and pos (world XYZ at soles), optional height in meters, action, face, phase in seconds, look (-1 through 1) and flip. Animate position explicitly. Walk/run poses do not translate the root. For exact stance use a custom joint solve and contact probes. Draw contact shadows in the 3D mesh.
- Ink actors face the viewer as depth-tested planes. They can pass behind scenery. For a profile or rear view, add an appropriate drawing. For a grip around an object split rear and front arm layers. For a close-up with genuine body rotation model the actor with 3D meshes. Keep poses and body proportions continuous when cutting.
- Keep anonymous background performers smaller and stagger phase, face, pose and color. Start with three people. Profile the full cast on a short sample before adding more. Each frame must be reproducible at any time.

## Geometry and effects

Use effects.prop(kind,paint) to create a cached mesh. Choose car, bench, tree, crate, tower or lamp. Use effects.instance(mesh,(x,y,z),angle,scale) for Y rotation in radians, size and position. Combine with effects.join(*meshes). Use village.cabin and pine for varied alpine buildings and trees. Rotate wheels and add occupants explicitly for moving vehicles.

After actors, use effects.grade(img,r,focus=5,aperture=2.5,fog='#d8e6fa',density=.009,contrast=1.05). Focus is in camera-space meters. This uses a depth mask with approximate blur. studio.finish(img,t,'snow') or 'rain' adds deterministic particles and glow. For a transition use effects.transition(a,b,u,'fade'), 'wipe' or 'flash' on two RGB frames of equal size. Keep text out of transitions until compositing is complete.

## Subtitles

Set CAPTIONS=True in the scene and pass --timeline words.json on every render. Word intervals use seconds as described in rules/AUDIO.md. One active word is fitted to 88% of the screen width at 85.5% height using bundled Montserrat. Keep hands, props and faces clear of this band. For caption-free review set CAPTIONS=False. Supplying --audio alone does not create transcription. For translations use the user's approved text.

## Verification

Run python3 "$S/selftest.py" and python3 "$S/studio_test.py". Review the actual MP4 and audit.json at the delivery resolution. A successful test of a pose is not a test of contact accuracy. The offline personal viewer and mobile renderer have separate capabilities.
