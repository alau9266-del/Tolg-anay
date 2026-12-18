# Scene contract

Use the import pattern in scripts/village.py. The runner adds its scripts directory to the module search path. Coordinates are world x, up y and depth z. Use six hex digits without a # for mesh colors.

- build() returns a static Mesh().freeze() pair of triangles and face colors. Cache repeated shapes. Place snow on the actual roof planes.
- dynamic(u) returns moving_mesh.freeze(), eye, target, vertical_fov_degrees. Normalized u runs from 0 through 1. For each beat clamp t = (u-start)/(end-start) to [0,1], then ease with t*t*(3-2*t). Keep eye separate from target and avoid looking straight down.
- sky(w,h) returns an h by w by 3 uint8 RGB NumPy array. Compute gradients once.
- overlay(img,u,seconds,grey) returns a PIL RGB image of unchanged dimensions. Use for controlled weather or titles. Scale details to the actual width. Avoid expensive blur on rough drafts.

For a growing village precompute complete buildings with variation. Show only supported parts in each stage. Move a crane load or builder between stages to explain the change. Keep the lens outside all roofs. Check the first and last frames of each stage. For an action short, animate joints around pivots, maintain foot contact and allow a reaction beat.

For limited CPU use --width 360 --fps 15 for a quick export. Reserve --quality for a final pass. Sample at the intended resolution and quality before long jobs. The timing estimate excludes encoding and depends on scene complexity. Prefer splitting a long story at cuts, keeping each clip below 90 seconds. Avoid unneeded full-frame effects and dense mesh tessellation.
