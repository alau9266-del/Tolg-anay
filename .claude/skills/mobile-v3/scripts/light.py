"""Screen-space pools of light and soft cast shadows on a horizontal receiver."""
import numpy as np
from PIL import Image

def floor_light(img,r,feet,lamps,level=0):
 mat,eye,f=r.view
 mat=mat.astype('f');eye=eye.astype('f');f=np.float32(f)
 h,w=r.depth.shape
 # Intersect only pixels under the horizon with the receiver, reject occluders.
 top=max(0,int(h*.5-f*mat[1,2]/max(.01,mat[1,1]))-3)
 if top>=h:return img
 v=(h*.5-np.arange(top,h,dtype='f')[:,None]-.5)/f
 u=(np.arange(w,dtype='f')[None,:]+.5-w*.5)/f
 ray=lambda j:u*mat[j,0]+v*mat[j,1]+mat[j,2]
 z=(level-eye[1])/np.minimum(-.001,ray(1))
 mask=(abs(r.depth[top:]*z-1)<.006)&(z<10)
 x=eye[0]+z*ray(0);p=eye[2]+z*ray(2)
 local=np.zeros_like(x)
 for a,b in lamps:
  local+=np.exp(-.48*((x-a)**2+(p-b)**2))
 shade=np.ones_like(x)
 for a,b,width in feet:
  dx=x-a;dz=p-b
  shade*=1-.47*np.exp(-((dx/width)**2+(dz/.23)**2)*1.2)
  shade*=1-.24*np.exp(-((dx-.42*dz)**2/(width*.69)**2+(dz+.63)**2/.84))
 out=np.asarray(img).copy()
 pixels=out[top:][mask].astype('f')
 multiplier=(np.array([.77,.85,1.06],'f')+local[mask,None]*np.array([.61,.31,.06],'f'))*shade[mask,None]
 out[top:][mask]=np.clip(pixels*multiplier,0,255).astype('uint8')
 return Image.fromarray(out)

def halos(img,r,lamps):
 mat,eye,f=r.view
 w,h=img.size
 out=np.array(img)
 for pos in lamps:
  x,y,z=(np.asarray(pos)-eye)@mat
  if z<=.08:continue
  a=int(w*.5+f*x/z);b=int(h*.5-f*y/z)
  if not (0<=a<w and 0<=b<h) or r.depth[b,a]>1/max(.08,z-.4):continue
  radius=max(1,int(f*.93/z));x0=max(0,a-radius);y0=max(0,b-radius)
  part=out[y0:b+radius,x0:a+radius]
  yy,xx=np.ogrid[:part.shape[0],:part.shape[1]]
  dist=((xx+x0-a)**2+(yy+y0-b)**2)/radius**2
  glow=(np.exp(-dist*6)*.57+np.exp(-dist*33)*.32)[:,:,None]
  part[:]=np.minimum(255,part+(255-part)*glow*[1,.68,.22]).astype('uint8')
 return Image.fromarray(out)
