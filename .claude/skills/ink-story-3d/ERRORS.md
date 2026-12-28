# Mistakes already corrected by the user: do not repeat

Go through this list on stills and on the preview. Every line was a real correction or a fault found in a render.

**Story and scenes**
- Scenes were invented that the reference does not have. Only the reference's scenes.
- Characters were redrawn when they already existed. Keep approved characters; change only what is asked.
- The wrong people did the action (kings instead of two guards buying). Check who does what in the reference.
- Voice, text and whispering did not follow the reference. Same meaning, same delivery, line by line.

**Placing**
- Left and right were swapped between the two kings. Check side, facing and hat colour for each person.
- A cart hid the guard. Everybody who matters is fully visible.
- An army stood on water instead of the bridge. Feet always on a surface.

**Bodies and hands**
- Bent legs and arms. Standing legs are straight, elbows bend naturally.
- Hands only touched objects. Fingers close round the thing (`hold`), as in the reference.
- Faces did not follow the story. Fear, surprise, anger and thinking change with the words, and the body moves with them.

**Hammer and tools**
- Too small, half transparent, lying sideways. Big head and handle, crisp in every frame (no motion blur), raised high, thrown down, upright at the strike with the handle toward the smith. The arm must not cover the head.

**Colour and light**
- Fire turned the walls yellow and the room too bright. Fire lights only the hearth; the room stays dark and grey-brown.
- Colours differed from the reference. Compare side by side, scene by scene, before the preview.
- Outdoor shots were hazy or purple. Little fog, clear sky colours.

**Camera**
- Moves differed from the reference. Same start, end and speed; smooth, never frozen, never through an object.

**Sound**
- Music too loud, too many noises. Music 12-17 dB under the voice; no wind beds, crickets, wordless murmurs, reaction boings or cut whooshes. Keep only sounds with a visible cause.

**Faults found in renders**
- Sky colour jumped at the middle of a night-to-day change: a value switched at half time. Blend everything, then check neighbouring frames.
- A character vanished in one frame when his time window ended. Move him out of frame first.
- A leftover caption stayed after an inserted pause. Redraw the shot after the join.
- The tapping hand covered the caption.
- Tests ran with a Python without scipy and drew old frames. Use `py/bin/python`, and read errors before looking at pictures.

**From the "diver chamber" film**
- The film seemed to freeze: 15 fps. Previews and finals at 30 fps, and no still camera.
- People looked like paper from the side. Turn them to the camera.
- Legs crooked or too short. Straight standing leg, knee folds in the step, legs long enough for the head.
- Heads of seated people went into the wall. Check people against pipes, shelves and door frames in every pose.
- A person leaving walks with the back to the camera, at the reference's distance.
- Money looked like a picture. Things people hold have thickness, layers and a shadow.
- The pipe's break and the hose job were unclear. Bring the object near, show the hole, show the connection and the flow.
- The sea was flat with stripes. Dark water, real waves, foam at the hull.
- The voice was unclear. No reverb on it, more presence, softer s/sh, quieter music.
- A lathe or cone drawn with the profile in the wrong order shows its inside. Reverse the points.
- Gauges seen from behind showed mirrored numbers. Close the back.
- A video was checked before the encoder had finished. Wait for its end, then check and send.
- The subscribe call was forgotten. Every video has it near the start.
- After the pause the old caption came back. Captions that began before it stay off.

**From the "teleport" film**
- Pictures lacked realism. Photo textures (Poly Haven, CC0), real models, reflections, soft shadows; the people stay ink drawings.
- The camera only ever looked from the front. Vary it: from the side, above, behind, near and far.
- The voice had long pauses and no life; then, sped up, the film was too fast to follow. Cut dead pauses, but leave a short one after each thought, and keep camera moves small.
- The film was hard to understand. Labels for the place, tags for who is who, split screen for "at the same time", wider framing.
- In the split screen the person appeared twice for a quarter of a second. Look at transitions frame by frame, not only at the finished state.
- Black frames after memory ran out were saved as good ones. Compare the film with the approved preview, all frames.
- "4K" was first only a larger 3D picture shrunk to Full HD. Check the size with ffprobe.
- The 4K file did not open on the phone. Send a Full HD copy.
- The poster at the end must not be forgotten.

**From the "painted horse" film**
- Colours were pale beside the reference. Compare still by still and measure patches; the user wants bright, clean, saturated colour.
- Light bounced off everything as if it were plastic. Matt materials, weak environment light, no white haze on wood, cloth and hair.
- Faces could not be read: eyes and mouth too thin and small. Then they had too much light on them. Bigger features, even light.
- While taking away the glare the people became dark ("odamchalarni rasvo qilyapsan"): dark gradients had been painted on coats and trousers. Never darken the people to fix the light of the scene.
- After that the picture was dull ("Xira bolmasin"): storm sky, mud and floor were darker than in the reference. Correct the place that differs, not everything at once.
- A tint left over from an old look made faces bluish in one shot. After a change of the look check all scenes, not one.
- Backgrounds were too close. Match the distance of things to the reference before the colours.
- 4K was asked for, then would not open on the phone. Full HD first, unless the user asks otherwise after hearing this.
- Pauses in the voice and a film longer than the reference. Same length and same line times as the reference.
- The code folder was rebuilt while a render was running, and frames of two versions mixed. Render from a folder nobody touches; put trial versions elsewhere.
**Working with the user**
- Do not start the full render before the user says so.
- Say the price before spending credits; report what was spent.
- Send the video as soon as it is ready; do not make the user ask.
