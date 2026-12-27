# The model film: "diver chamber" (folder `diver/`)

The user said to take the way this film was made as the model ("Bu video yasalishini ozinga namuna qilip ol", 2026-12-27). Start a new narrated story film from this method and this code. 62.8 s, 17 shots, 1080x1920, 30 fps: a stick-limbed crew, a steel pressure chamber on a ship, a diving bell, the sea floor, a broken pipe.

## Order of work
1. **Study the reference frame by frame**: shot list with start times, camera start, end and speed, distance of people and things, colours, decor, how people walk, what each object does, where the music rises. Keep contact sheets and compare every shot with them.
2. **Own words, own people, own voice.** Quote the voice price and wait for approval. `voice_align.py` (needs `pocketsphinx`; `narration.mp3` plus `nar16.wav`, 16 kHz mono 16-bit) gives word times, `voice_tight.py` shortens long pauses, `voice_clean.py` makes the clear version that the user accepted.
3. **Every cut, gesture and sound hangs on a word time** (`src/voice.json`, `w('word')` in `audio.py`).
4. **Stills, then a moving 540x960 preview at 30 fps.** Fix faults without being asked. Send one file.
5. **Full render only at the user's word.** Then check, then send without being asked again.

## Commands
```sh
S=.claude/skills/ink-story-3d/diver
bash $S/setup.sh <new empty folder>; cd <folder>
cp <narration 48 kHz mono> voice48.wav            # the narration is not in the skill
py/bin/python voice_clean.py && py/bin/python audio.py
S=.6 bash sheet.sh out/a.jpg 6 260 1 8 17.5 32.5  # stills on one sheet
bash strip.sh 4 5 .066 8 200 out/walk.jpg         # a movement frame by frame
NODE_PATH=$(npm root -g) node camera_check.js     # longest still stretch, jerks inside a shot
bash render.sh fr .5  && bash encode.sh fr out/preview.mp4 540     # 7-12 min
bash render.sh ff 1.5 && bash encode.sh ff out/final.mp4 1080      # about an hour, in the background
```
Frames already there are skipped. After a change, copy only the unchanged ranges to a new folder and render the rest.

## Subscribe call near the start (always)
```sh
py/bin/python subscribe_add.py line.wav "Are you subscribed? If so, let's begin!" 3.967 hero words.json   # after audio.py
bash build.sh && S=.6 bash sheet.sh out/s.jpg 6 330 3.95 4.15 4.45 5.6 6.8 7.0 7.7 8.03
```
`line.wav` is the line in the narrator's voice (quote the price first), `3.967` a story time between two sentences, `hero` a person who is in that shot, awake, with free hands. The story and its music stand still, the camera glides to the person, they turn to the viewer, wave and say the line, the button pops up, a hand taps it on the last word, the bell rings, the camera glides back and the story goes on. Story times in the shots stay as they were; the film gets longer by `len` in `src/sub.json`. The text is always the one in SKILL.md (about 40 characters). `words.json` (word times, given with the voice) is optional. `subscribe_add.py off` removes it. If the film was already rendered, keep the frames before the pause, shift the later ones by `len*30` and draw the pause and the first second after it.

## Code
- `build.sh` joins `src/main.head.js`, `main.tail.js`, `main.vid.js`, `main.one.js`, `main.end.js` into `src/main.js`. Never edit `main.js`. A later `SH(start,fn)` replaces an earlier shot with the same start, so `main.one.js` wins over `main.vid.js`.
- `char.js` people on canvas (pose in metres; `p.turn` turns the back to the camera, `p.lg` lengthens the legs, `walk()` steps with a straight standing leg and a folding knee). `world.js`, `kit.js` materials and parts, `tub.js` chamber, `ship.js`, `deep.js` sea floor and pipe, `tex*.js` textures.
- `LC(t,[[time,position,target,fov,focus],...])` camera path, `SK` shakes, `OV` colour fade, `AN` changes a person's pose in one shot.
- People turn to the camera (billboards), so they never look like paper from the side.
- Open sea: `wS` in `main.tail.js`. Rolling waves, dark blue, sky reflection, sun glitter, broken foam along the hull and a wake.

## Sound that was accepted
Voice dry (no reverb), mud at 280-520 Hz cut, presence at 1.7 and 3.3 kHz up, s/sh softened, level evened; music about 18 dB under the voice; effects dip while someone speaks; -14 LUFS, peak -1.5 dB. The first mix, with room reverb on the voice, was called unclear.
