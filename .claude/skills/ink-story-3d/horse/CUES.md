# horse_audio.py: cue names

`[second, name, gain]`, `[second, name, gain, length]`, hooves also `[..., length, cycle, phase]`, brush also `[..., length, strokes]`.
Gain 1 = the level already set against the voice; effects drop 4.5 dB by themselves while someone speaks. The second is the moment of the visible contact.
`py/bin/python cues.py` makes cues.json from film.json; `py/bin/python horse_audio.py` makes master.wav; then `measure.py master.wav cues.json` and `levels.py`. `look.py name[:length] ...` draws effects alone into spec.png.

| name | length matters (default) | sensible gain | note |
|---|---|---|---|
| brush | yes (.92) | .8-1 | one stroke per .46 s, or give the number of strokes |
| drip | yes (.1 = one drop) | .6-1 | longer = a drop every .2-.4 s |
| whoosh_soft | yes (.38) | .6-1 | whip pan, once in the film |
| horse_snort | no (.75) | .8-1 | |
| horse_neigh | no (1.55) | .8-1 | not used in the present cues.py |
| hooves_walk | yes (2.24) | .9-1.1 | cycle 1.12 s, 4 even beats, dirt |
| hooves_gallop | yes (2.0) | .8-1 | cycle .50 s, 4 quick beats then air |
| hooves_pack | yes (2.0) | 1-1.2 | four galloping horses |
| hooves_mud | yes (2.24) | .45-1 | cycle 1.12 = walk; .5 = gallop |
| coins | yes (.6) | 1 | |
| money_bag, stamp | no | .9-1 | not used in the present cues.py |
| chalk | yes (.9) | 1 | not used in the present cues.py |
| crowd_cheer | yes (2.4) | .6-1 | |
| crowd_gasp | no (.95) | 1-1.2 | breath, then a small "oh" |
| thunder | yes (3.0) | .8-1 | |
| rain | yes (6.0) | .8-1.1 | fades in and out inside its length |
| drop_nose | no | 1-1.1 | |
| gate_open | yes (.9 = bell) | 1 | clang at once, bell from .10 s |
| ribbon, squelch | no | 1 | |
| guards_grab | no (.75) | 1.25 | |
| reveal_hit, reveal_hit2, reveal_hit3 | no (1.0) | 1 | three steps upwards |
| flag_flap | yes (1.2) | .8 | cloth only |
| whistle | yes (.45) | .9 | |
| sad_trombone_short | no (1.45) | .8-1 | two notes; not used in the present cues.py |
| cup_shine | no | 1-1.1 | |
| sub_pop, sub_click, sub_bell | no | 1.5, 1, 1.4 | |
| end_hit | no | 1 | in F, same moment as `last_hit` |
| duck | yes (3) | 1 | music down 26 dB; not needed inside a `sub` section |

Hooves: cycle under .8 s is a gallop, slower is a walk; phase 0-1 = where in the cycle the cue starts (0 = on the first beat).

Sections: sly, cheeky, tense, race, wash, reveal, warm, win, `sub` (almost silent), `stop` (music freezes on a thin trembling note). Repeat with a number: sly2.
D minor / F major, 120 beats a minute. Each starts with a downbeat at its second; the tempo bends slightly so whole beats fill it.

Other keys: `last_hit` = second of the last chord; `voice_clean` true only for a raw voice (default: only the overall level is set).
