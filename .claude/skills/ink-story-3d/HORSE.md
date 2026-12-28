# The painted-horse film (folder `horse/`)

2026-12-28, English, 65 s, 26 pictures, Full HD, made as a one-to-one remake of a reference video: a man paints a slow horse to look like a fast one, the rain washes the paint off. The latest engine: begin here for outdoor scenes, horses, crowds, rain, and whenever colours must match a reference. Method of [DIVER.md](DIVER.md), camera and skeleton in [MOTION.md](MOTION.md).

```sh
S=.claude/skills/ink-story-3d/horse
bash $S/setup.sh <new empty folder>; cd <folder>; export NODE_PATH=$(npm root -g)   # photo textures (CC0), PH=<folder> reuses a copy
NS=2 node film.cjs out 1 30 300                      # stills by frame number
bash render.sh pv .667 3                             # preview frames ; then bash render.sh full 1.5 3 in the background
FR=poster node render.js full 1.5 1 0; bash finhd.sh full film.mp4 && bash check.sh film.mp4 preview.mp4
```
The voices are not in the skill. `film_data.py` makes `src/film.json` (cuts, captions, lips) from them, `cues.py` the sound cues, `horse_audio.py` the original music and effects (`CUES.md`). `src/film.json` of the finished film is there, so pictures can be drawn without the voices.

Files: `r.*` renderer, `h.sets` stable and rooms, `h.outs` outdoors, sky, rain, crowd, `h.pics` the 26 pictures and their looks, `h.act1/2` acting, `h.move` and `skel` bones, `h.cam` camera moves, `h.sub` subscribe scene, `h.poster` last picture.

## Colours that match the reference
- The scene is lit and graded; the ink people must show exactly the painted colour. `gradeLUT()` in `world.js` inverts the grade once per look into a 33x33x33 table; the sprite shader looks the colour up. The earlier 16-step loop in the shader gave the same picture at almost half the speed.
- Call `gradeLUT()` after the look of a picture is set, never before.
- Measure, do not judge by eye: average colour of the same patch (coat, sky, floor, face) in the reference still and in ours, scene by scene, then change paint or light until they agree.
- 1.5 times the size plus 2 light samples is enough for Full HD: about 5 s a frame overall with three workers.
