"""Station greeting. Example of 2D ink performers in a 3D winter set."""
from village import build as town,sky
from geometry import Mesh
from studio import actors,finish
from effects import grade
from light import floor_light,halos
from math import sin,cos,pi
import numpy as np
CAPTIONS=True
def build():
 m=Mesh()
 for j in range(14):
  for i in range(-5,6):
   z=-4+j*.38;x=i*.84+(j%2)*.42
   m.box(x,-.06,z,.827,.12,.366,['a98771','b09886','b89c85','bba08b','bc9985'][(i*11+j*7+i*j)%5])
 m.box(0,-.04,-1.55,9,.056,5.6,'57444d')
 for j in range(-6,7):
  m.box(j*.7,.56,.8,.09,1.14,.1,'502f44')
  m.box(j*.7,1.16,.8,.15,.08,.14,'ffe3a3')
 for y in [.3,.93]:m.box(0,y,.8,9,.12,.12,'603e4f')
 for x in [-1.24,1.24]:
  m.box(x,1.5,.43,.105,3,.105,'24304b')
  for y,w,h,c in [(.18,.24,.36,'282334'),(.42,.18,.14,'745644'),(2.45,.24,.14,'ac7841'),(2.53,.41,.08,'262031'),(3.10,.49,.07,'272235')]:
   m.box(x,y,.43,w,h,w,c)
  m.box(x,2.82,.43,.35,.53,.35,'ffeb9f')
  m.cone(x,3.11,.43,.38,.36,'344260')
  for a in [-.17,.17]:m.box(x+a,2.83,.245,.031,.56,.031,'2c2538')
 for j in range(25):
  x=(j-12)*.225;y=3.56+.18*x*x
  m.box(x,y,1.3,.23,.02,.03,'30243c',roll=.36*x)
  m.box(x,y-.062,1.3,.044,.11,.035,'2e3042')
  m.box(x,y-.14,1.3,.064,.077,.066,'fff1b3')
 terrain,colors=town()
 terrain[:,:,1]-=.07
 return tuple(np.concatenate(pair) for pair in zip((terrain,colors),m.freeze()))

def dynamic(u):
 m=Mesh()
 m.box(-.94,.24,-1.18,.68,.47,.36,'c35e38')
 for x in [-1.16,-.72]:m.box(x,.24,-1.18,.056,.485,.38,'ffc456')
 m.box(-.94,.53,-1.18,.24,.08,.09,'4a3540')
 return m.freeze(),(.65-1.3*u,1.29+.09*sin(pi*u),-5.55+.56*u),(.01,1.33,-.45),52
def probes(u):
 return {'points':{'left':(-.51,1.42,-.45),'right':(.52,1.42,-.63)}}
def layers(img,r,u,t,grey):
 if not grey:img=floor_light(img,r,[(-.51,-.45,.41),(.52,-.63,.36),(-.94,-1.18,.52)],[(-1.24,.43),(1.24,.43)])
 img=actors(img,r,[dict(name='guide',pos=(-.51,0,-.45),action='wave',amount=min(u/.2,(1-u)/.2),face='happy',look=1),
                      dict(name='pilot',pos=(.52,0,-.63),action='wave',amount=min((u-.34)/.21,(1-u)/.14),face='shock' if u<.4 else 'happy',look=1,flip=True,height=1.72,phase=.32)],t,grey)
 if grey:return img
 img=grade(img,r,focus=5.05-.56*u,aperture=5,fog='#e8cae6',density=.009,contrast=1.08,edge=.34)
 return halos(img,r,[(x,2.82,.43) for x in (-1.24,1.24)])
def overlay(img,u,seconds,grey):
 return img if grey else finish(img,seconds,'snow',.26)
