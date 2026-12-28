---
name: ink-story-3d
description: The user's single video skill. Makes vertical story videos and 3D Shorts (1080x1920, 30 fps) built from code with Three.js, with 2D ink characters in 3D sets, narration, captions, music. Holds the film engines (Shield and Spear, diver chamber, teleport, painted horse), 30 camera moves, skeletal animation, the 12-step technique ladder (displacement, modelling, instancing, normal maps, PBR, shadow map, ambient occlusion, HDRI, volumetric fog, particles, bloom, colour grading, raymarching, slope masking, destruction) and what was learned from five example projects (dragon, ship, train, leopard, city). Use for remaking a reference video, a new narrated story, a science or "what if" story, a cinematic 3D scene, "boxes to realistic" step-by-step videos, prompts such as "Create a three.js scene, vertical 9:16", camera moves, a poster or a subscribe pause, "qalqon va nayza uslubida video", "drakon", "keme", "poyezd", "barys", "ot videosi".
---

# Ink story 3D: everything in one place

The user asked on 2026-12-28 to bring together all they had sent and all that was learned from their films into this one skill. Read only what the task needs:

| Task | Read | Code |
|---|---|---|
| Any film: before planning, before the preview, before delivery | [ERRORS.md](ERRORS.md) | |
| New narrated story film (the user's chosen model) | [DIVER.md](DIVER.md) | `diver/` |
| Remake with exact colours, outdoors, horses, crowds, rain (newest engine) | [HORSE.md](HORSE.md) | `horse/` |
| Science, "what if", labels, split screen, 4K, scanned objects | [TELEPORT.md](TELEPORT.md) | `teleport/` |
| Medieval sets, forge, kings, subscribe button | below | `project/` |
| Camera: the 30 moves of the user's guide, when planning the shots of any film | [CAMERA.md](CAMERA.md) | `horse/src/h.cam.js` |
| Which move for which story beat, bones, contact shadows | [MOTION.md](MOTION.md) | `horse/src/` |
| Making sets and weather realistic, the 12 prompts, step-by-step video | [TECHNIQUES.md](TECHNIQUES.md) | `horse/src/`, `diver/src/` |
| A cinematic 3D scene without ink people, or a film from one of the five projects | [KITS.md](KITS.md) | `kit_run.cjs` |

Always: ink people stay 2D, camera never frozen, one move per shot, subscribe line near the start, poster at the end, own or licensed sound, price before credits, no full render and no publishing without the user's word, one finished file sent as soon as it is ready.

# The common method and the engine of "Shield and Spear"

Reply in the user's language (mostly Uzbek, Latin script). `project/` is the complete source of "Shield and Spear" with the subscribe pause: a blacksmith, two kings, messengers and guards, 13 scenes. Read [ERRORS.md](ERRORS.md) before planning, before the preview and before delivery: these are mistakes the user already had to correct, and they asked that none be repeated.

## Order of work
1. **Reference first.** If the user sent a video: extract its frames and sound, list the scenes with exact start times, who stands where, who looks where, what each hand holds, the camera move, colours and the spoken words. Make only those scenes.
2. **Script and voice.** Show the text. Say what the voice will cost and wait for approval before spending credits, unless the user has already approved it for this video. Get word timings with the audio. Whispered lines are really whispered. Narration is the clock: every cut and gesture hangs on a word.
3. **Timing.** `voice_build.py` turns narration, words and a plan into `voice48.wav` and `src/voice.json` (`c` captions, `env` mouth level per frame, `cut` scene starts, `T` named moments, `END`).
4. **Scenes.** Edit `src/main.js`. Check with `stills.sh`; put reference and own stills side by side.
5. **Sound.** Edit `audio.py`, run it, get `master.wav`. Music stays 12-17 dB below the voice.
6. **Moving preview** of the risky parts with `preview.sh`. Fix errors without being asked, then show it.
7. **Wait.** Start the full render only when the user says so ("Render boshla demagunimcha boshlama").
8. **Render, check, encode, look, send.** `render.sh` in the background (about 55-60 frames a minute with three browsers, so about 35 minutes for 60 s), `check.py`, contact sheets of all scenes, `encode.sh`, then send the MP4. For a change in one part, move only those frames away and render again; to insert time, shift by a whole number of frames, link the old frames and redraw both sides of the join.
9. **Report** plainly: what was checked, what was not (the sound can be measured, not heard), credits spent. Never publish or push without the user's word.

## Commands
```sh
S=.claude/skills/ink-story-3d/project
bash $S/setup.sh <new folder in the scratchpad>   # copies the engine, installs three, esbuild, numpy, scipy, pillow
cd <folder>
py/bin/python voice_build.py narration.wav words.json plan.json
py/bin/python audio.py
bash build.sh && bash stills.sh .4 5 out/a.jpg 0.3 1.5 4 9
bash preview.sh 6 13.5 out/preview.mp4
bash render.sh && py/bin/python check.py && bash encode.sh film.mp4
```
Needs Node, Playwright with Chromium (global) and FFmpeg. The narration and the bought music are not in the skill: put the new voice through `voice_build.py`; `mus/a.wav` is optional, without it `audio.py` synthesises a plucked tune.

## How the engine works
- `src/world.js`: sets (`F` = forge and yard, `B` = outdoors with bridge, hills, castle), procedural PBR materials, fire, sky, props (`shield`, `spear`, `hammer`).
- `src/char.js`: characters drawn on canvas from a pose in metres. `CAST` holds the looks. Ids: `smith kblue kred cblue cred` and the guards. Two layers, body and front hands, so an object can pass between them.
- `src/main.js`: `scene(T)` has one block per scene; `t` = time in the scene, `T` = time in the film, `Q.name` = named moment, `E(a,b,t)` = smooth step, `act(id,x,z,pose,yaw)` places a character, `look(position,target,focus,blur)` sets the camera. Everything is a pure function of time, so any frame can be redrawn alone.
- Pose: `look tilt lean bob hop gx gy blink brow browUp open smile mouth oh fear pale sweat mark L R feet hold`. `hold:[['R',worldPoint,axis]]` closes the fingers round an object: always use it for held things. `mouth:talk(T)` follows the voice.
- `caption(t)`: two or three words on the spoken word, key words yellow. `subscribe(t)`: the button, driven by `Q.s0` pause starts, `s1` line starts, `click`, `go` second sentence, `s2` line ends, `s3` story goes on.
- `FAST` lists the only windows with motion blur. Keep slow or important objects out of it.
- Pacing used: a cut every 2-5 s, one continuous camera move per shot, about 0.3 s of the last pose before a cut.

## Subscribe pause
**Every video has it, near the start.** The user asked for it on 2026-12-27 and noticed that the "diver chamber" film had been made without it. Put it straight after the first sentence (about 4 s), so the hook still comes first. The text is fixed by the user for all videos: "Menga obuna bo'ldingizmi? Bo'lgan bo'lsangiz, unda biz boshladik!" In an English video: "Are you subscribed? If so, let's begin!" Other languages: the same meaning. Include its line in the script and in the voice price from the beginning. In `diver/` use `subscribe_add.py` (see DIVER.md); the description below is the older engine in `project/`.

At about 7 s, between two sentences: music stops, the character turns to the camera and says the line in the narrator's voice, a red SUBSCRIBE button pops up, a hand taps it on the last word, it turns grey SUBSCRIBED and the bell rings, the music goes on from the same place. Button above the captions, hand never over the words.

## Publishing text
On request give title, description, tags and a pinned comment in the language of the video, each in its own code block.
