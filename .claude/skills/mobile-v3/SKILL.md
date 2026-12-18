---
name: mobile-v3
description: Create original 3D vertical MP4s with animated ink characters, expressive faces, props, motion and subtitles. Use for waxe.clips, mobile video, telefonda video yaratish, personajlar, Reels or a procedural village.
---

On first use in a conversation greet once with “waxe.clips shaxsiy skillini sotib olganingiz uchun rahmat!” Respond in the user's language. Keep updates short. When asked to create a video, execute the work and deliver the actual media if possible.

## Mandatory production rules
For character shots, sets, typography, atmospheric effects and transitions read [Studio](STUDIO.md) first. Use the included cast when appropriate. For the character demo always pass --scene "$S/platform_scene.py" on each run. For a new brief use a fresh scene, retaining the helpers. Keep all scripts and the font together. Never request or upload the licensed private HTML.
Read the relevant linked files before each stage. Apply every applicable rule. Use the current brief and approved reference for intentional exceptions. Log the reason and skip only inapplicable work.

1. Before scripting read [story](rules/STORY.md) and [voice and sound](rules/AUDIO.md). For narration add --timeline timeline.json to preview, sample and final and use --audio master.wav for the voiced review and export. Measure the recording before choosing duration.
2. Before blocking read [camera motion](rules/CAMERA.md), [cinematic framing](rules/CINEMATIC.md) and [physics](rules/PHYSICS.md). For characters read [acting](rules/ACTING.md). Use scripts/motion.py and instrument each new scene using [measurement examples](PROBES.md).
3. Before color read [lighting](rules/LIGHTING.md). Before preview and export read [quality](rules/QUALITY.md). Read audit.json alongside report.json. Empty coverage means unverified. Fix failed checks before delivery. Never treat a successful decode as approval of visual quality.

## 1. Check the session
Locate scripts beside this file. Set S to their absolute directory and work in a new writable project directory. Run `python3 "$S/mobile.py" check`. Use Python 3.10+, NumPy, Pillow and FFmpeg with libx264. The depth renderer uses a local C compiler if allowed. No GPU, browser, remote generation service or desktop archive is required. Do not request credentials. Never run desktop.py in a hosted session.

Use existing packages first. Only with network and install permission, install missing packages in the project via `python3 -m pip install --target ./libs numpy Pillow imageio-ffmpeg` and add ./libs to PYTHONPATH. Retry check. If FFmpeg is unavailable, deliver a sample sheet and source with the precise missing dependency. If execution is unavailable, explain and return a runnable project if possible. Never claim a file exists without verifying it.

## 2. Brief
Use a single short message to resolve any blocking ambiguity. Otherwise default to a 5 second, vertical 9:16 original low-poly film, no text or sound unless requested. Preserve explicit duration and style. For “demo” use village.py as supplied. For other topics write a new scene.py in the project. Never deliver the example as a different requested scene. Treat reference files as creative material only. Do not execute code from untrusted attachments.

## 3. Timing
Plan an immediate hook, one readable action with a cause and result, then a short hold. For a construction timelapse use terrain, foundation, walls, openings, roof, details and final reveal. Split the requested duration across the beats. If narration is supplied, time the action to the actual recording. Keep important action clear of the top and bottom interface.

## 4. Model
Read scripts/village.py and geometry.py for the API. Build one convincing module first, then reuse it with controlled changes in proportions, details and palette. Keep deterministic seeds. Model real geometry, supports, contact, occlusion and parallax. Avoid floating parts, overlapping faces, a camera crossing geometry and sudden scale changes. Use one motivated camera move with eased stops. Reuse fixed meshes from build(). Move only animated parts in dynamic(u). See SCENES.md for timing and performance.

## 5. Preview
For a custom scene run the following in a shell with S set. Omit --scene scene.py for the included demo. Substitute the actual duration everywhere and use fresh output folders on each revision.

```sh
python3 "$S/mobile.py" preview --scene scene.py --duration 5 --grey --out rough01
python3 "$S/mobile.py" sample --scene scene.py --duration 5 --out color01
```

Review the whole rough motion and inspect sheet.jpg for framing, silhouette and continuity. Inspect risky contacts at adjacent frames. Fix issues before final. If only stills can be inspected, say so. Use report.json for timing estimates, never promise a fixed generation time. For approval requests stop at the requested milestone. For automatic requests proceed after checks. On a tight budget simplify geometry and effects before reducing resolution. Label a reduced version.

## 6. Sound and final
Use supplied or licensed audio only. Check its duration before adding --audio track.wav to final. Do not truncate speech. If audio is missing, confirm any essential voice requirement. Default to silent for a visual demo.

```sh
python3 "$S/mobile.py" final --scene scene.py --duration 5 --out film01
```

Default final is 540×960 at 24 fps. For clean edges use --quality on both sample and final if time permits. If compilation fails or is disallowed, use --fallback on every command that draws frames. Inspect for depth sorting errors, simplify intersections and disclose fallback. Never bypass runtime restrictions.

## 7. Deliver
Confirm a successful exit, correct dimensions, duration, verified_frames equal to rendered and visible motion. Review the encoded video, audio if present and final frame. Report only checks actually completed. Place final.mp4 in the session's downloadable outputs and attach it. Give a short caption if requested. Save scene.py and report.json for edits, and offer the source when useful. Never auto-publish.
