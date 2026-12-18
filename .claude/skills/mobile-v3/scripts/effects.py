"""Depth-aware mobile post processing. Apply after actors and before captions."""
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw
import numpy as np
from functools import lru_cache
from math import sin,pi
from geometry import Mesh

@lru_cache(5)
def vignette(w,h):
 y,x=np.ogrid[-1:1:complex(h),-1:1:complex(w)]
 return Image.fromarray((255*np.clip((x*x+y*y-.4)/1.6,0,1)).astype('uint8'))

def grade(img,r,focus=None,aperture=2.5,fog=None,density=.01,saturation=1.,contrast=1.,edge=.16):
 w,h=img.size
 if focus is not None:
  if focus<=0:raise ValueError('Positive focus distance required')
  radius=max(.3,aperture*w/540)
  mix=np.clip((np.abs(r.depth*focus-1)-.23)*1.6,0,1)
  blurred=img.filter(ImageFilter.GaussianBlur(radius))
  img=Image.composite(blurred,img,Image.fromarray((255*mix).astype('uint8')))
 if fog is not None:
  mist=1-np.exp(-max(0,density)/np.maximum(.001,r.depth))
  mist[r.depth==0]=0
  img=Image.composite(Image.new('RGB',(w,h),fog),img,Image.fromarray((mist*255).astype('uint8')))
 if saturation!=1:img=ImageEnhance.Color(img).enhance(saturation)
 if contrast!=1:img=ImageEnhance.Contrast(img).enhance(contrast)
 if edge:img=Image.composite(ImageEnhance.Brightness(img).enhance(max(0,1-edge)),img,vignette(w,h))
 return img

def transition(a,b,u,mode='fade'):
 u=max(0,min(1,u));u=u*u*(3-2*u)
 if u==0:return a
 if u==1:return b
 if mode=='fade':return Image.blend(a,b,u)
 if mode=='flash':return Image.blend(a if u<.5 else b,Image.new('RGB',a.size,'white'),sin(pi*u)**6)
 if mode!='wipe':raise ValueError(mode)
 w,h=a.size;mask=Image.new('L',(w,h))
 ImageDraw.Draw(mask).rectangle((0,0,int(w*u),h),fill=255)
 return Image.composite(b,a,mask.filter(ImageFilter.GaussianBlur(w*.02)))

def instance(mesh,xyz,angle=0,scale=1):
 from math import cos
 p,c=mesh;co=cos(angle);si=sin(angle)
 return ((p*scale)@np.array([[co,0,-si],[0,1,0],[si,0,co]],np.float32)+np.array(xyz,np.float32),c)

def join(*meshes):
 return tuple(np.concatenate(x) for x in zip(*meshes))

@lru_cache(32)
def prop(kind,paint='d45033'):
 m=Mesh();b=m.box
 if kind=='car':
  b(0,.48,0,3.8,.65,1.62,paint)
  b(.1,1,0,2.16,.65,1.49,'436175')
  b(.1,1.37,0,2.3,.13,1.58,paint)
  for x in [-.98,.13,1.18]:b(x,1,0,.115,.66,1.55,paint)
  for side in [-1,1]:
   b(-1.91,.56,side*.56,.075,.21,.35,'fff3c2')
   for x in [-1.22,1.22]:
    for radius,c,d in [(.355,'212332',.83),(.195,'bbcbd9',.85)]:
     m.polygon([(x+radius*np.cos(k*pi/10),.355+radius*np.sin(k*pi/10),side*d) for k in range(20)],c)
 elif kind=='bench':
  for x in [-.8,.8]:
   for z in [-.23,.23]:b(x,.22,z,.08,.44,.08,'353943')
   b(x,.68,.23,.08,.72,.08,'353943')
  for z in [-.2,0,.2]:b(0,.48,z,2,.09,.18,paint)
  for y in [.7,.94]:b(0,y,.23,2,.2,.1,paint)
 elif kind=='crate':
  b(0,.5,0,1,1,1,paint)
  for x in [-.43,.43]:
   for z in [-.5,.5]:b(x,.5,z,.11,1,.07,'5b3926')
  for y in [.08,.92]:b(0,y,0,1,.11,1.1,'7d512a')
 elif kind=='tower':
  b(0,2,0,2,4,2,paint);m.cone(0,4,0,1.63,1.32,'384860',8)
  for j in range(4):
   for x in [-.44,.44]:b(x,.52+j*.95,-1.01,.38,.57,.03,'ffcd78')
 elif kind=='lamp':
  b(0,1.29,0,.08,2.58,.08,'282536');b(0,2.73,0,.4,.52,.4,'ffdb84')
  m.cone(0,3,0,.36,.3,'34353d')
 elif kind=='tree':
  b(0,.6,0,.2,1.2,.2,'624332')
  for y,rad in [(.5,.9),(1.2,.71),(1.9,.48)]:m.cone(0,y,0,rad,1.4,paint)
 else:raise ValueError(kind)
 return m.freeze()
