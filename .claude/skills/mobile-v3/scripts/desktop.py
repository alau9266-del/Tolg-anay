"""Optional offline setup for the owner's trusted local desktop archive only."""
import argparse, shutil, zipfile
from pathlib import Path, PurePosixPath

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--pack',required=True,type=Path)
p.add_argument('--out',required=True,type=Path)
a=p.parse_args()
root=Path(__file__).resolve().parents[1]
dest=a.out.resolve()
if dest.is_relative_to(root): p.error('Choose an output outside the skill.')
prefix='fearpick-style/plugin/skills/'
expected={'fp-'+s for s in 'start setup niche story visual sound publish'.split()}
with zipfile.ZipFile(a.pack) as z:
    if sum(i.file_size for i in z.infolist())>128*1024**2 or z.testzip():
        p.error('Unexpected size or damaged ZIP')
    plan={}
    for item in z.infolist():
        if item.is_dir() or not item.filename.startswith(prefix): continue
        tail=item.filename[len(prefix):]
        path=PurePosixPath(tail)
        if not path.parts or path.parts[0] not in expected or '..' in path.parts or ':' in tail or chr(92) in tail:
            p.error('Unexpected entry')
        target=(dest/'.claude'/'skills'/path).resolve()
        if not target.is_relative_to(dest) or target in plan: p.error('Invalid path')
        plan[target]=item
    if any(prefix+s+'/SKILL.md' not in z.namelist() for s in expected): p.error('Missing skill')
    license_data=z.read('fearpick-style/plugin/LICENSE.md')
    dest.mkdir(parents=True,exist_ok=False)
    (dest/'LICENSE.md').write_bytes(license_data)
    for target,item in plan.items():
        target.parent.mkdir(parents=True,exist_ok=True)
        with target.open('xb') as f: f.write(z.read(item))
    shutil.copytree(root,dest/'.claude'/'skills'/'mobile-v3',ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    (dest/'CLAUDE.md').write_text("""Private local workspace. Keep the source pack and its license local.
For quick original 3D videos use mobile-v3. Use fp-story for narration timing and fp-sound for audio planning if requested. Use fp-visual for desktop Three.js scenes only. Use the same duration, shot plan and approved script between engines. Do not execute Three.js files as Python or silently substitute the demo for a desktop shot. Keep the original desktop project intact.
""",encoding='utf8')
    print(len(plan),'local files and mobile-v3 prepared in',dest)
