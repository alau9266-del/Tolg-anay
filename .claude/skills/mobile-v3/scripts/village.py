"""Original winter tram example. Modify build(), dynamic(), sky() and overlay() for your own film."""
from geometry import Mesh
import math,random
from PIL import ImageDraw,ImageFilter
import numpy as np

def cabin(m,x,z,w,h,wood):
 b=m.box
 b(x,h/2,z,w,h,2.7,wood)
 for face in [-1,1]:
  m.polygon([(x-w/2,h,z+1.35*face),(x+w/2,h,z+1.35*face),(x,h+w*.4,z+1.35*face)],wood)
  b(x+face*w*.28,h+w*.18,z,w*.77,.25,3.28,'c6e0ff',roll=-face*.6747)
  b(x+face*w*.28,h+w*.18-.2,z,w*.77,.14,3.25,'331f3b',roll=-face*.6747)
  b(x+face*w*.29,h*.57,z-1.375,w*.21,.75,.07,'ffbb61')
  b(x+face*w*.29,h*.57,z-1.45,.055,.8,.06,'764637')
  b(x+face*w*.29,h*.57,z-1.45,w*.23,.055,.07,'764637')
  for j in range(3):
   b(x+face*(w*.51),h*.59,z-.85+j*.85,.08,.69,.46,'ffa744')
  for j in range(6):
   b(x+face*(.22+j*.18)*w*.5,h+w*.4*(.78-j*.18)-.05,z-1.66,.09,.11,.09,'ffe194')
 b(x,.75,z-1.4,.72,1.55,.13,'35263d')
 b(x,h+.26,z-1.4,.48,.48,.12,'ffd987')
 b(x+w*.32,h+w*.31,z+.6,.44,1.2,.43,'59324a')
 b(x+w*.32,h+w*.31+.6,z+.6,.57,.18,.54,'edf7ff')
 b(x,.057,z,w+1,.1,3.55,'839ecb')

def pine(m,x,z,h):
 m.box(x,h*.22,z,.18,h*.44,.18,'32283e')
 for i in range(4):
  y=h*(.13+i*.155);r=h*(.226-.037*i)
  m.cone(x,y,z,r,h*.41,'164052')
  m.cone(x,y+h*.048,z,r*.93,h*.38,'afcce6')

def build():
 m=Mesh();r=random.Random(67)
 for j in range(33):m.box(0,-.14,-4+j*2,100,.27,2.02,'afc8ee')
 for j in range(22):
  x=r.uniform(-49,49);h=r.uniform(9,26)
  m.cone(x,0,49,r.uniform(8,15),h,'303e6d',7)
  m.cone(x,h*.68,49,3.8,h*.33,'bbcfee',7)
 for row in range(4):
  for i in range(-4,5):
   x=i*5.6+(row%2)*2.8
   z=row*6+6+r.uniform(-.8,.8)
   cabin(m,x,z,3.6,r.uniform(2.1,3.4),r.choice(['834046','355579','594969','994639']))
   pine(m,x+2.6,z-1.2,r.uniform(2,6))
 for x,z,h in [(-4.3,1,6.2),(4.6,.5,5.8),(-2.2,3,3.2),(2.9,2.5,2.4)]:pine(m,x,z,h)
 # Steel cables follow y = 7.2 + 0.09 x.
 for z in [-.3,.3]:m.box(0,7.2,z,54,.048,.047,'161d38',roll=math.atan(.09))
 for i in range(-18,19):
  x=i*.4;y=2.9+.018*x*x
  m.box(x,y,3.1,.42,.022,.02,'463253',roll=math.atan(.036*x))
  m.box(x,y-.09,3.1,.09,.14,.1,'ffe794')
 return m.freeze()

def trolley(u):
 x=-3.15+6.3*u
 return x,7.2+.09*x

def probes(u):
 x,y=trolley(u)
 return dict(points={'cabin':(x,y-1.62,0)},links={'cable':((x,y,.3),(x,7.2+.09*x,.3),0,.005)})

def dynamic(u):
 m=Mesh();x,y=trolley(u)
 # Gravity holds the gondola below its trolley.
 def box(a,b,z,w,h,d,c):m.box(x+a,y+b,z,w,h,d,c)
 for z in [-.3,.3]:
  box(0,0,z,.62,.16,.19,'1c2842')
  box(0,-.53,z,.1,1.05,.1,'425875')
 box(0,-1.04,0,2.26,.22,1.74,'182744')
 box(0,-.9,0,2.18,.12,1.68,'e4faff')
 box(0,-1.62,0,2.02,1.02,1.52,'ffb55c')
 box(0,-2.3,0,2.13,.68,1.63,'dd3335')
 box(0,-2.68,0,1.9,.13,1.46,'24283b')
 box(0,-2.24,0,2.14,.075,1.65,'ffe1ab')
 for a in [-1,-.38,.38,1]:box(a,-1.55,0,.085,1,1.6,'992039')
 box(0,-1.6,0,2.06,.07,1.58,'aa4135')
 for a in [-.83,.83]:box(a,-2.42,-.823,.14,.13,.05,'fffbbc')
 eye=(1.8-3.6*u,6.4+math.sin(u*math.pi)*.75,-8.3+2.6*u)
 target=(x*.73,4.55+.45*u,0)
 return m.freeze(),eye,target,52

def sky(w,h):
 stops=[(19,26,65),(67,83,150),(235,143,146),(255,201,156)]
 a=np.linspace(0,1,h)
 colors=np.stack([np.interp(a,[0,.21,.4,.56],p) for p in zip(*stops)],1)
 return np.tile(colors.astype('uint8')[:,None,:],(1,w,1))

def overlay(img,u,seconds,grey):
 w,h=img.size;d=ImageDraw.Draw(img,'RGBA');r=random.Random(48)
 if not grey:
  glow=img.resize((w//4,h//4))
  warm=np.asarray(glow).copy()
  warm[warm[:,:,0]<210]=0
  from PIL import Image,ImageChops
  soft=Image.fromarray(warm).filter(ImageFilter.GaussianBlur(w/95)).resize((w,h))
  img=ImageChops.add(img,soft.point(lambda v:int(v*.38)))
  d=ImageDraw.Draw(img,'RGBA')
 for i in range(440):
  z=r.uniform(.2,1);x=(r.random()+.03*math.sin(seconds*1.5+i)+u*.12*z)%1*w
  y=(r.random()+.095*z*seconds)%1*h
  rad=w*.0034*z*z
  d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=(255,255,255,int(70+160*z)))
 return img
