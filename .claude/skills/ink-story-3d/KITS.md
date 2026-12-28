# The five example projects

Complete working code the user sent and asked to learn from: `drakon-kod.zip`, `keme-kod.zip`, `poiyz-kod.zip`, `barys-kod.zip`, `astana-lrt-kod.zip`. **They are not in this repository**, because it is public and the code was written by other people. What was learned from them is in [TECHNIQUES.md](TECHNIQUES.md). When a film needs a kit itself, ask the user to send its zip, unpack it in the scratchpad so that the folders are called as in the table, and run it with `kit_run.cjs`, which makes all five work here (the originals are for macOS with a GPU).

| Kit | Scene | Steps | Length | Look here for |
|---|---|---|---|---|
| `dragon` | rider on a water dragon, mountain lake | 0-12 | 47.5 s | waves and wake, mirror water, scales, fire, spray, race of three |
| `ship` | icebreaker, mountains, blizzard | 0-11 | 50.4 s | hull, rust, snow, smoke, beams, breaking ice |
| `train` | steam train on a collapsing bridge | 0-11 | 52.4 s | locomotive, terrain on a curve, bridge failure |
| `leopard` | drawn man, snow leopard, steppe | 5 layers | 28.4 s | fur, 2D person in 3D, sub-frame blur, comic timing, synthesised sound |
| `city` | Astana light railway, station, crowd | - | about 52 s | city from code, many small people, glass towers at sunset, cards |

```sh
K=.claude/skills/ink-story-3d; export KITS=<folder with dragon ship train leopard city> NODE_PATH=$(npm root -g)
cd <any folder with node_modules/three>             # or THREE=<path to the three package>
node $K/kit_run.cjs ship out .33 43:0 43:4 43:11         # stills: second:step ; .33 = quick look
node $K/kit_run.cjs dragon out 1 5 15 40                 # stills of the film itself, full size
node $K/kit_run.cjs train fr .5 40-46@30                 # frames of a part, resumable; join them with ffmpeg
N=8 node $K/kit_run.cjs leopard out 1 7.6                # N = sub-frames, 14-24 for a final picture
```
All five were run this way on 2026-12-28 with three 0.188 (stills, all steps of dragon, ship and train); a full film was not rendered. The runner itself makes `city` start without its voice file. Fonts of `leopard` and `city` come from Google Fonts in the original and fall back to a serif here: replace them with `project/www/mo.ttf` before using their text. `render.mjs` and `tools/encode.swift` are the authors' own exporters for macOS.

**Making a new film from a kit** (the user's guide says the same): copy the kit to the scratchpad, keep structure, camera and motion, change subject, place and texts, show 4-6 stills, wait for the word "render". The texts "Комментке ... деп жаз" are the author's call to action: replace them with the user's subscribe line.

**Rights:** other people's work that the user received. Use the kits to learn and to build the user's own films. Never commit them here.
