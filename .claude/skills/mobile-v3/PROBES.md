# Instrument a custom scene

Import motion from scripts in the scene module. Use the same pose function for dynamic(u) and probes(u). The renderer supplies u in [0,1]. Use seconds i/fps for sound, ending motion on the last displayed frame. Below, pose(u) stands for actual scene transforms. Do not measure an ideal target against itself.

```python
from motion import track, orbit, ik, flight, shade, shadow
def probes(u):
    p = pose(u)
    checks = dict(
        points={"face":p.nose, "wrist":p.hand},
        heads={"driver":(p.crown,p.chin)},
        band=(.75,.84),
        detail=False,
        links={"forearm":(p.elbow,p.wrist,p.forearm_length,.002)},
        gaps={"roof":(p.roof_inner_y-p.crown_local_y,.015)})
    if p.gripping:
        checks["links"]["grip"]=(p.hand,p.handle,0,.005)
    return checks
```

World coordinates are triples. Camera projection uses this engine's right axis, vertical field of view and 9:16 viewport. points checks the center 80% horizontally, full height and optional forbidden band measured from the top. heads checks both endpoints and projected size. detail permits a large head. links checks distance against desired length and tolerance. gaps checks signed clearance against its minimum. Measure moving obstacles in the same local frame. If an actor is intentionally offscreen, measure the current visible subject instead. Add further tests to the scene as needed.

```python
eye=track([(0,[0,2,-7]),(1,[1,2,-5]),(2,[2,2,-4])],seconds)
eye2=orbit([0,1,0],5,3.14+u*.6,1)
elbow=ik(shoulder,handle,pole,.31,.27)
ball=flight(release_position,release_velocity,seconds-release_time)
color=shade("a25a32",face_normal,sun_direction)
floor_point=shadow(top_vertex,sun_direction,y=.002)
```

Apply flight only after release and before impact. Use seconds for track, radians for orbit and a world-space bend reference for ik. Verify the path stays clear. An invalid probe stops rendering with its frame index. Use a fresh directory after fixes.

Read audit.json. Coverage counts frames per category, including only sampled frames for sample. Stills are measured after overlay and before video encoding. Use a clean color pass for comparison. Warnings flag possible holds, blank frames and cuts, not definitive errors. The timeline check covers ordering and bounds only. Listen for actual sync. The review cannot infer a limb or obstacle without geometry and measurements. Run python3 scripts/selftest.py for synthetic regression checks.
