"""Python 3.10+. One scene per run. All output goes to a new directory."""
import argparse,importlib.util,json,os,shutil,subprocess,sys,time,math,hashlib
from pathlib import Path
sys.dont_write_bytecode=True
here=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('mode',choices=['check','preview','sample','final'])
p.add_argument('--scene',type=Path,default=here/'village.py')
p.add_argument('--out',type=Path,default=Path('mobile-out'))
p.add_argument('--duration',type=float,default=5)
p.add_argument('--width',type=int,choices=[270,360,540,720,1080])
p.add_argument('--fps',type=int,choices=[8,12,15,24,30])
p.add_argument('--audio',type=Path)
p.add_argument('--timeline',type=Path)
p.add_argument('--grey',action='store_true')
p.add_argument('--fallback',action='store_true')
p.add_argument('--quality',action='store_true',help='2x supersampling')
args=p.parse_args()
if not 0.25<=args.duration<=90:p.error('duration must be 0.25 to 90 seconds')
if args.audio and not args.audio.is_file():p.error('Audio missing')
def ffmpeg():
 binary=shutil.which('ffmpeg')
 if not binary:
  try:
   import imageio_ffmpeg
   binary=imageio_ffmpeg.get_ffmpeg_exe()
  except (ImportError,RuntimeError):pass
 return binary
ff=ffmpeg()
if args.mode=='check':
 print(json.dumps(dict(python=sys.version.split()[0],numpy=bool(importlib.util.find_spec('numpy')),pillow=bool(importlib.util.find_spec('PIL')),ffmpeg=ff,compiler=shutil.which('cc') or shutil.which('gcc') or shutil.which('clang') or shutil.which('cl'),free_MB=shutil.disk_usage('.').free//1048576)))
 sys.exit()
from geometry import Renderer
from audit import Review,camera,timing
from PIL import Image,ImageDraw
start=time.perf_counter()
spec=importlib.util.spec_from_file_location('project_scene',args.scene.resolve())
scene=importlib.util.module_from_spec(spec);spec.loader.exec_module(scene)
preview=args.mode=='preview'
w=args.width or (270 if preview else 540);h=w*16//9
fps=args.fps or (8 if preview else 24)
n=max(2,round(args.duration*fps));scale=2 if args.quality else 1
sample=args.mode=='sample'
review=Review()
if args.timeline:
 words=json.loads(args.timeline.read_text(encoding='utf-8-sig'))
 timing(words,n/fps)
if args.audio and ff and not sample:
 audio=subprocess.run([ff,'-v','error','-xerror','-i',str(args.audio.resolve()),'-map','0:a:0','-ac','1','-ar','8000','-t',str(n/fps+1),'-f','s16le','-'],stdout=subprocess.PIPE,check=True)
 if not audio.stdout or len(audio.stdout)/16000>n/fps+.001:sys.exit('Empty or overlong audio. Check duration before export.')
if not sample and not ff:sys.exit('No FFmpeg. Use --mode sample (positional: sample) or install imageio-ffmpeg.')
out=args.out.resolve()
out.mkdir(parents=True,exist_ok=False)
r=Renderer(args.fallback)
backend='depth' if r.fn else 'numpy-depth'
print('Backend:',backend,flush=True)
if not r.fn and args.mode=='final' and not args.fallback:sys.exit('Depth pass unavailable. Inspect preview before choosing --fallback.')
static=scene.build();bg=scene.sky(w*scale,h*scale)
def frame(i):
 u=i/(n-1);obj,eye,target,fov=scene.dynamic(u)
 probe=scene.probes(u) if hasattr(scene,'probes') else {}
 try:camera(eye,target,fov,probe)
 except ValueError as err:raise ValueError(f'Frame {i}: {err}') from err
 img=r.draw(bg,[static,obj],eye,target,fov,args.grey)
 if hasattr(scene,'layers'):
  img=scene.layers(img,r,u,i/fps,args.grey)
 img=scene.overlay(img,u,i/fps,args.grey)
 if args.timeline and getattr(scene,'CAPTIONS',False):
  from studio import caption
  img=caption(img,words,i/fps)
 if scale!=1:img=img.resize((w,h),Image.Resampling.LANCZOS)
 review.inspect(i,img,probe,fps,i in picks)
 return img
video=out/(args.mode+'.mp4')
def verify(path):
 cmd=[ff,'-v','error','-xerror','-i',str(path),'-map','0:v:0','-f','framemd5','-']
 report=subprocess.check_output(cmd,text=True)
 frames=[x for x in report.splitlines() if not x.startswith('#') and x.strip()]
 if len(frames)!=n or str(w)+'x'+str(h) not in report or len({x.split(',')[-1] for x in frames})<2:raise RuntimeError('Check frame count, size or motion')
 if args.audio:subprocess.run([ff,'-v','error','-xerror','-i',str(path),'-map','0:a:0','-f','null','-'],check=True)
 return len(frames)
if sample:
 ids=sorted({0,n//2,n-1})
else:
 ids=range(n)
 temp=out/'encoding.mp4'
 cmd=[ff,'-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-framerate',str(fps),'-i','pipe:0']
 if args.audio:cmd+=['-i',str(args.audio.resolve()),'-map','0:v','-map','1:a:0','-af','apad','-c:a','aac','-b:a','160k','-shortest']
 cmd+=['-c:v','libx264','-threads','2','-preset','veryfast','-crf','21' if preview else '17','-pix_fmt','yuv420p','-movflags','+faststart',str(temp)]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
picks=sorted({round(j*(n-1)/5) for j in range(6)}) if not sample else ids
sheet=Image.new('RGB',(540,2*344 if not sample else 344),'#151a23')
times=[]
try:
 for i in ids:
  tick=time.perf_counter();img=frame(i)
  times.append(time.perf_counter()-tick)
  if i in picks:
   if sample:img.save(out/f'frame-{i}.png')
   j=picks.index(i);x=j%3*180;y=j//3*344
   sheet.paste(img.resize((180,320),Image.Resampling.LANCZOS),(x,y))
   ImageDraw.Draw(sheet).text((x+6,y+324),f'{i/fps:.2f} s',fill='white')
  if not sample:proc.stdin.write(img.tobytes())
finally:
 if not sample:
  try:proc.stdin.close()
  finally:proc.wait()
sheet.save(out/'sheet.jpg',quality=91)
if not sample:
 if proc.returncode:raise RuntimeError('FFmpeg failed')
 verify(temp);temp.rename(video)
stats=dict(mode=args.mode,scene_sha256=hashlib.sha256(args.scene.read_bytes()).hexdigest(),backend=backend,size=[w,h],fps=fps,seconds=n/fps,rendered=len(times),verified_frames=n if not sample else 0,avg_image_ms=round(sum(times)*1000/len(times),2),estimated_image_seconds=round(sum(times)*n/len(times),2),wall_seconds=round(time.perf_counter()-start,2),audio=bool(args.audio and not sample))
review.report.update(frames=len(times),timeline='validated' if args.timeline else 'not supplied',grey=args.grey)
(out/'audit.json').write_text(json.dumps(review.report,indent=2),encoding='utf8')
(out/'report.json').write_text(json.dumps(stats,indent=2),encoding='utf8')
print(json.dumps(stats))
