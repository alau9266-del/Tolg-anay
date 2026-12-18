"""Lightweight perspective triangle renderer. Camera looks along +Z; Y is up."""
import ctypes as ct, math, shutil, subprocess, sys, tempfile
from pathlib import Path
from functools import lru_cache
import numpy as np
from PIL import Image,ImageDraw

@lru_cache(None)
def color(c):
 return tuple(bytes.fromhex(c)) if isinstance(c,str) else c

class Mesh:
 def __init__(self): self.tri=[];self.rgb=[]
 def polygon(self,pts,c):
  for a,b in zip(pts[1:],pts[2:]):
   self.tri.append((pts[0],a,b));self.rgb.append(color(c))
 def box(self,x,y,z,w,h,d,c,tilt=0,roll=0):
  # full dimensions, rotation around X then Z in radians
  co,si=math.cos(tilt),math.sin(tilt); cr,sr=math.cos(roll),math.sin(roll)
  v=[]
  for i in range(8):
   a,b,f=(.5 if i&1 else -.5)*w,(.5 if i&2 else -.5)*h,(.5 if i&4 else -.5)*d
   b,f=b*co-f*si,b*si+f*co
   v.append((x+a*cr-b*sr,y+a*sr+b*cr,z+f))
  for face,k in zip(((0,1,3,2),(4,6,7,5),(0,2,6,4),(1,3,7,5),(2,3,7,6),(0,1,5,4)),(1,.64,.75,.82,1.14,.52)):
   self.polygon([v[i] for i in face],tuple(min(255,int(t*k)) for t in color(c)))
 def cone(self,x,y,z,r,h,c,n=8):
  p=[(x+r*math.sin(i*math.tau/n),y,z+r*math.cos(i*math.tau/n)) for i in range(n)]
  for i in range(n):
   self.polygon((p[i-1],p[i],(x,y+h,z)),tuple(int(t*(.78+.21*math.cos(i*math.tau/n))) for t in color(c)))
 def freeze(self):
  return np.asarray(self.tri,np.float32).reshape(-1,3,3),np.asarray(self.rgb,np.float32).reshape(-1,3)

class Renderer:
 def __init__(self,software=False):
  self.fn=None;self.tmp=tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
  cc=shutil.which('cc') or shutil.which('gcc') or shutil.which('clang')
  if software:return
  src=str(Path(__file__).with_name('depth.c').resolve())
  lib=str(Path(self.tmp.name)/('depth.dll' if sys.platform=='win32' else 'depth.so'))
  if not cc and not shutil.which('cl'):return
  args=[cc,'-O3','-fPIC','-shared',src,'-o',lib,'-lm'] if cc else ['cl','/nologo','/O2','/LD',src,'/link','/OUT:'+lib]
  try:
   subprocess.run(args,cwd=self.tmp.name,check=True,capture_output=True,timeout=20)
   self.lib=ct.CDLL(lib);self.fn=self.lib.paint
   self.fn.argtypes=[ct.c_int,ct.c_int,ct.c_void_p,ct.c_void_p,ct.c_int,ct.c_void_p,ct.c_void_p];self.fn.restype=None
  except (OSError,subprocess.SubprocessError):self.fn=None
 def draw(self,bg,meshes,eye,target,fov,grey=False):
  h,w,_=bg.shape
  norm=lambda x:x/max(np.linalg.norm(x),1e-8)
  forward=norm(np.subtract(target,eye));right=norm(np.cross([0,1,0],forward))
  mat=np.array([right,np.cross(forward,right),forward],np.float32).T
  t=(np.concatenate([x[0] for x in meshes])-np.asarray(eye,np.float32))@mat
  c=np.concatenate([x[1] for x in meshes])
  mask=t[:,:,2].min(1)>.08
  t=t[mask];c=c[mask]
  t[:,:,2]=1/t[:,:,2]
  factor=h*.5/math.tan(math.radians(fov/2))
  t[:,:,0]=w/2+t[:,:,0]*t[:,:,2]*factor
  t[:,:,1]=h/2-t[:,:,1]*t[:,:,2]*factor
  mask=(t[:,:,0].max(1)>=0)&(t[:,:,0].min(1)<w)&(t[:,:,1].max(1)>=0)&(t[:,:,1].min(1)<h)&np.isfinite(t).all((1,2))
  t=np.ascontiguousarray(t[mask],np.float32);c=c[mask]
  if not len(t):raise ValueError('No visible geometry')
  fog=np.clip((1/t[:,:,2].mean(1)-12)/60,0,.88)[:,None]
  c=c*(1-fog)+np.array([113,139,183])*fog
  if grey:c=np.repeat(c.mean(1)[:,None]*.75+46,3,axis=1)
  c=np.ascontiguousarray(c,np.uint8)
  if self.fn:
   z=np.zeros((h,w),np.float32);bg=np.array(bg,np.uint8,order='C',copy=True)
   self.fn(w,h,bg.ctypes.data,z.ctypes.data,len(t),t.ctypes.data,c.ctypes.data)
   out=Image.fromarray(bg)
  else:
   pixels=bg.copy();depth=np.zeros((h,w),np.float32)
   xs=np.arange(w,dtype=np.float32)+.5;ys=np.arange(h,dtype=np.float32)+.5
   lo=np.maximum(0,np.ceil(t[:,:,:2].min(1)-.5)).astype(int)
   hi=np.minimum([w,h],np.floor(t[:,:,:2].max(1)+.5)).astype(int)
   area=np.prod(hi-lo,axis=1)
   for i in np.flatnonzero(area>0):
    (a,b,z),(d,e,q),(f,g,r)=t[i]
    det=(e-g)*(a-f)+(f-d)*(b-g)
    if abs(det)<1e-7:continue
    x,y=lo[i];X,Y=hi[i]
    dx=xs[x:X]-f;dy=ys[y:Y,None]-g
    u=((e-g)*dx+(f-d)*dy)/det
    v=((g-b)*dx+(a-f)*dy)/det
    inv=r+u*(z-r)+v*(q-r)
    region=depth[y:Y,x:X]
    visible=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1.000001)&(inv>region)
    region[visible]=inv[visible]
    pixels[y:Y,x:X][visible]=c[i]
   out=Image.fromarray(pixels)
  self.depth=z if self.fn else depth
  self.view=(mat,np.array(eye),factor)
  return out.convert('L').convert('RGB') if grey else out
