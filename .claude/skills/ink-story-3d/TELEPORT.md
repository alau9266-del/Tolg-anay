# The newest film: "teleport" (folder `teleport/`)

"This machine has killed him a thousand times" (2026-12-28, English, 64 s, 20 shots, 2160x3840, 30 fps). A philosophy story: a teleporter copies you to Mars and destroys the original. The user asked to add how it was made to the skill. Start here for science, technology and "what if" stories, for photo-textured sets, for 4K, and for films with split screen, labels or a poster at the end. People and voice rules are those of [DIVER.md](DIVER.md).

## Order of work
1. **Script with a turn**: hook in the first two seconds (picture and sentence together), subscribe call, one idea explained step by step, the turn, a question at the end. Show it and wait.
2. **Pictures of the scenes first**, then a moving preview, then the full render. The user approves each.
3. **Voice** (quote the price, wait). Normal speed with pauses: a first version cut tight and sped up was called too fast, and hard to understand. What was accepted: tempo 1.04, a pause of 0.15-0.45 s after each thought (`big` in `film_data.py`).
4. **Make it understandable without sound.** Whoever has not read the script must know at every moment where we are and who is who:
   - a place label (EARTH / MARS) at the top left of every shot, and a different colour for each place;
   - a tag over the head when two people look the same (ORIGINAL, COPY, DESTROYED, #994...);
   - two things at the same time = split screen (shot 131), one half per place;
   - wide enough framing: the place is recognisable, not only a face;
   - every cut on the word that names the new thing.
5. **Calm camera**: the first preview moved too fast to follow. `CAL` in `m_film.js` shrinks each move to about 45 %, `ZOOM` steps back.
6. **Preview at 720x1280, approved by the user, is kept**: the final film is compared with it frame by frame.
7. **Full render at the user's word**, check, send, without being asked again. Then offer title, description, tags.

## Commands
```sh
S=.claude/skills/ink-story-3d/teleport
bash $S/setup.sh <new empty folder>; cd <folder>   # photo textures from Poly Haven (CC0), about 220 MB; PH=<folder> uses a copy you have
# voice: put n.wav + words.json (narration, 48 kHz mono, [[word,start,end],...]) and line.wav + line_words.json (subscribe line) into voice/
(cd voice; ../py/bin/python fast.py; ../py/bin/python voice_clean.py film_raw.wav film_clean.wav; ../py/bin/python trim.py; ../py/bin/python voice_clean.py film_raw2.wav film_clean2.wav)
py/bin/python film_data.py          # shots, captions, lips -> src/film.json, voice48.wav
py/bin/python cues.py && py/bin/python teleport_audio.py && py/bin/python measure.py master.wav cues.json
bash build.sh; export NODE_PATH=$(npm root -g)
node still.js out .5 13:41 131:44.5                          # stills at film time
bash render.sh pv .667 3 && OS=1 SC=.667 bash finish.sh pv preview.mp4 720     # preview
OS=2 bash render.sh full 2 3                                  # 4K, in the background, 3 to 4 hours
OS=2 bash finish.sh full film_4k.mp4 && bash check.sh film_4k.mp4 preview.mp4
bash phone.sh film_4k.mp4 film_phone.mp4                      # Full HD copy for the phone
```
The narration is not in the skill. `script.txt` has the text.

## 4K
- `OS` = output size (1 = 1080x1920, 2 = 2160x3840), `s` = size of the 3D picture. Both must be 2: with only a larger `s` the result is still Full HD.
- About 10 frames a minute with four workers. A worker grows to 4 GB, so 16 GB hold **three** safely; `render.sh` restarts each after 8 chunks. A background job is stopped after 2 hours: run the same line again, it goes on where it was.
- When memory ran out, the graphics process died and the next frames came out **black, and were saved as good ones**. `render.js` now stops at that point, and `check.sh` with the approved preview finds every frame that differs. Never skip it.
- To redraw some frames: `FR="1281 1282" OS=2 node render.js full 2 1 0`.
- Colours: `r.head.js` (saturation of pale colours +34 %, contrast, local clarity, little bloom). Faces stay white.
- **Send the Full HD copy first**: the 280 MB 4K file did not open on the user's phone. Keep the 4K file for YouTube and say so.

## Code
- `build.sh` joins `r.head r.end r.help r.load r.sets r.pics m_a m_b m_c m_film poster` into `src/main.js`. Never edit `main.js` or `m_film_.js`; never build during a render.
- `r.load.js` list of photo textures and models, `r.sets.js` pod, laboratory, Mars hall, Mars surface, kitchen; `r.help.js` lights, camera path, `put()` = a person in the set, atoms, beam.
- `mv[n]=(u,t,d)=>...` one function per shot: `m_a` 0-6, `m_b` 7-12, `m_c` 13-18. `u` 0..1 through the shot, `t` seconds.
- `m_film.js` hook, subscribe scene, labels (`pillAt`, `tag`, `labels`), captions, split screen, `window.film(T)` = the picture at film time T.
- `film_data.py` cut list `P` (shot, first word, offset, speed) and caption pieces; `D` = the longest time a shot's own action lasts.
- `cues.py` which sound at which moment; `teleport_audio.py` makes all music and effects itself (`list` shows the names).
- `poster.js` the last half second and the Shorts cover, big text at the top, one tag at the bottom. **Every film ends with the poster.**
