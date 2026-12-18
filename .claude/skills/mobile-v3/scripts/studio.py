"""Original mobile ink performers. World Y up, position at the soles."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np
from math import sin,cos,pi
from pathlib import Path
from functools import lru_cache
import random

# coat, accent, skin, headwear, accessory
CAST={
 'pilot':('28416a','efb956','db9266','cap','goggles'),
 'ranger':('396b5f','f7b052','b96643','brim','scarf'),
 'medic':('ecf0eb','ed5456','854b37','band','cross'),
 'sailor':('225589','e8f3fa','f1bc87','cap','scarf'),
 'engineer':('d86b2c','ffc940','a95e3d','hard','goggles'),
 'chef':('fff9dd','d13242','edb780','chef','scarf'),
 'artist':('a14d7b','efa15a','b36c45','beret','glasses'),
 'detective':('b5834c','602c39','e7ae7e','brim','glasses'),
 'reporter':('3a6396','eb6b59','ae6442','hair','glasses'),
 'farmer':('3976a0','f5bc62','ecab7a','brim','scarf'),
 'skier':('d43454','48c7da','e39664','knit','goggles'),
 'guide':('109584','ffb03a','744331','knit','scarf'),
 'scholar':('655795','f9c655','cf8763','hair','glasses'),
 'courier':('f39a27','283854','955034','cap','scarf'),
 'mechanic':('477798','ee6726','f0b67a','hard','cross'),
 'traveller':('6c548a','f89359','c47452','beret','scarf')}
INK='#1b192d'
FACES=('calm','happy','sad','angry','shock','fear','sleep','talk','wink','proud')
ACTIONS=('idle','wave','walk','run','point','cheer','crouch','reach')
@lru_cache(32)
def paint_layer(w,h,c,roundness=0):
 from PIL import ImageColor
 y,x=np.ogrid[-1:1:complex(h),-1:1:complex(w)]
 base=np.array(ImageColor.getrgb(c),float)
 shade=1.01-.12*x-.065*y-.12*(x*x+.35*y*y)+.11*np.exp(-((x+.48)**2)*18)
 if roundness:
  shade=1-.17*np.maximum(0,(x-.06)**2+(y-.06)**2-.38)-.16*np.maximum(0,-y-.12)
  v=np.clip(base*shade[:,:,None]+(1-shade[:,:,None])*np.array([-24,-37,65]),0,255)
 else:v=np.minimum(255,base*shade[:,:,None])
 return Image.fromarray(v.astype('uint8'))

def sprite(name,t,action='idle',face='calm',phase=0,look=0,amount=1):
 if action not in ACTIONS or face not in FACES:raise ValueError('Unknown pose or expression')
 coat,accent,_,hat,extra=CAST[name]
 coat,accent='#'+coat,'#'+accent
 im=Image.new('RGBA',(360,480));d=ImageDraw.Draw(im)
 k=list(CAST).index(name)%16
 hair=['#543228','#393039','#7d5b44','#362329','#634233','#aa8060','#412734','#665744'][k%8]
 def line(points,c=INK,w=7):
  d.line(points,c,w,joint='curve')
  for x,y in (points[0],points[-1]):
   r=w/2;d.ellipse((x-r,y-r,x+r,y+r),c)
 def oval(x,y,a,b,c,edge=None,w=3):
  d.ellipse((x-a,y-b,x+a,y+b),c,edge,w)
 def curve(a,b,c,n=14):
  return [tuple((1-u)**2*i+2*u*(1-u)*j+u*u*l for i,j,l in zip(a,b,c)) for u in [i/n for i in range(n+1)]]
 def shape(p,c,edge=7,roundness=0):
  x=int(min(a for a,b in p));y=int(min(b for a,b in p));w=int(max(a for a,b in p))-x+2;h=int(max(b for a,b in p))-y+2
  mask=Image.new('L',(w,h));ImageDraw.Draw(mask).polygon([(a-x,b-y) for a,b in p],255)
  im.paste(paint_layer(w,h,c,roundness),(x,y),mask)
  line([*p,p[0]],INK,edge)
 def ring(x,y,a,b):
  return [(x+a*cos(i*pi/32),y+b*sin(i*pi/32)) for i in range(64)]
 t+=phase;run=action=='run';walk=action in ('walk','run')
 speed=pi*(4 if run else 2);swing=sin(t*speed) if walk else 0
 bob=35 if action=='crouch' else -abs(swing)*11 if walk else 2*sin(3*t)
 width=[48,55,52,60,58,67,45,49,46,59,50,51,54,48,65,47][k]
 # Ink legs and shaped boots
 for s in (-1,1):
  x=180+28*s+59*s*swing
  y=457-(48 if run else 21)*max(0,s*cos(t*speed)) if walk else 457
  line(curve((180+s*23,303+bob),(180+s*(37+bob*.65)+35*s*swing,366+bob),(x,y-24)),INK,8)
  shape([(x-12,y-35),(x+8,y-35),(x+10,y-17),(x+21,y-7),(x+21,y),(x-13,y)],'#49424a',5)
  line([(x-9,y-31),(x+3,y-31)],'#88715b',3)
  line([(x-10,y-4),(x+17,y-4)],'#302835',3)
  if k%3==0:
   for j in range(3):line([(x-3,y-26+5*j),(x+7,y-26+5*j)],'#c4a579',2)
 # Tailored pear-shaped coat
 a=width
 top=163+bob;low=321+bob
 outline=curve((141,top),(126,top+2),(180-a,low-63))+curve((180-a,low-63),(180-a-1,low-6),(180,low))+curve((180,low),(180+a+1,low-6),(180+a,low-63))+curve((180+a,low-63),(230,top+2),(219,top))
 shape(outline,coat,8)
 d2=ImageDraw.Draw(im)
 if k in (1,6,9,11,15):
  for j in range(5):
   y=top+40+18*j;L=a-11
   line([(180-L,y),(180+L,y)],'#284443' if k in (1,11) else '#554255',2)
  for j in range(-2,3):line([(180+j*16,top+21),(180+j*16,low-26)],'#36313f',2)
 for s in [-1,1]:
  cx=180+s*(a-24)
  y=low-65
  d2.polygon([(cx-11,y),(cx+11,y),(cx+8,y+29),(cx-8,y+29)],coat,INK,2)
  line([(cx-10,y+6),(cx+10,y+6)],INK,2);oval(cx,y+4,2,2,'#ffca65')
 line([(181,top+21),(181,low-6)],'#382b31',3)
 for j in range(4):oval(188,top+40+j*23,4,4,'#e3b460','#593921',2)
 if extra=='scarf':
  for x,y in [(163,low-28),(192,low-8)]:
   shape([(x-12,top+7),(x+11,top+7),(x+16,y),(x-7,y)],accent,4)
   for j in range(int((y-top-25)/9)):line([(x-6,top+23+j*9),(x+9,top+21+j*9)],'#ac5d2a',2)
   for j in range(5):line([(x-6+5*j,y-5),(x-5+5*j,y+5)],'#ad6a33',3)
 elif extra=='cross':
  for j in (0,1):line([(156-j*11,top+48-(1-j)*11),(156+j*11,top+48+(1-j)*11)],accent,7)
 else:
  shape([(157,top+8),(204,top+8),(181,top+60)],'#f2e8cd',3)
  shape([(177,top+13),(186,top+13),(189,top+54),(182,top+65),(175,top+54)],accent,2)
 # Curved wire limbs, cuffs and gloves
 for s in (-1,1):
  sh=(180+40*s,top+30);el=(180+(a+12)*s-34*s*swing,top+82);hand=(180+(a+11)*s-60*s*swing,top+148)
  if action=='cheer' or (action=='wave' and s==1):
   q=min(1,max(0,amount));q=q*q*(3-2*q)
   el=(180+s*(a+12+(112-a-12)*q),top+82-10*q)
   hand=(180+s*(a+11+(94-a-11+10*sin(t*8))*q+18*sin(pi*q)),top+148-196*q)
  if action in ('point','reach') and s==1:
   el=(286,top+56);hand=(331,top+37*(action=='reach'))
  line(curve(sh,el,hand),INK,8)
  x,y=hand;sg=1 if y>sh[1] else -1
  shape([(x-13,y-15*sg),(x+13,y-15*sg),(x+11,y-2*sg),(x-11,y-2*sg)],accent,4)
  oval(x,y+6*sg,12,16,'#493632',INK,5)
  oval(x-7*s,y+4*sg,6,8,'#62463c',INK,3)
  line([(x,y+6*sg),(x+7*s,y+7*sg)],INK,2)
 # Round porcelain face, hat shadows and small expressive ink features
 y=112+bob;r=58+[1,0,-3,3,1,3,-3,-1][k%8]
 shape(ring(180,y,r,r),'#fff9ef',8,1)
 for s in [-1,1]:
  if k not in (5,12):
   shape([(180+s*(r-3),y-10),(180+s*(r-12),y-37),(180+s*(r-19),y-36),(180+s*(r-12),y+6),(180+s*(r-3),y+7)],hair,2)
 if hat=='hair':
  shape(curve((121,y-9),(124,y-86),(201,y-63))+curve((201,y-63),(244,y-55),(238,y-10))+[(205,y-38),(192,y-27),(158,y-35)],hair,6)
  line(curve((136,y-40),(155,y-63),(184,y-55)),'#987860',3)
 else:
  if hat=='chef':
   for x in (148,180,212):oval(x,y-54,34,33,'#fff8ed',INK,5)
   d.rectangle((147,y-62,211,y-28),'#fff8ed')
  elif hat=='beret':
   shape(ring(168,y-48,68,28),coat,6)
  else:
   shape(curve((120,y-26),(122,y-80),(176,y-77))+curve((176,y-77),(237,y-77),(240,y-26)),coat,7)
  if hat=='knit':
   oval(179,y-80,17,17,accent,INK,5)
   for j in range(9):line([(143+j*9,y-54),(140+j*10,y-30)],'#235459',2)
  if hat=='hard':line([(180,y-72),(180,y-32)],accent,9)
  shape([(121,y-38),(239,y-38),(236,y-21),(124,y-21)],accent,5)
  if hat=='brim':shape(ring(180,y-25,88,10),accent,6)
  if hat=='cap':shape(curve((132,y-24),(202,y-2),(252,y-26)),coat,5)
  if extra=='goggles':
   for x in (155,205):
    oval(x,y-48,20,16,'#6f9da6',INK,6);line([(x-9,y-48),(x-1,y-56)],'#cde8df',4)
 xx=180+look*8
 for s in (-1,1):
  x=xx+s*17
  blink=face=='sleep' or (face=='wink' and s==1) or t%3.6>3.47
  if face in ('fear','shock') and not blink:
   oval(x,y+15,8,11,'white',INK,3);oval(x+2*look,y+16,3,5,INK)
  elif not blink:oval(x+look*2,y+16,6,6,INK)
  if face not in ('fear','shock') or blink:line(curve((x-10,y+14),(x,y+10),(x+10,y+14)),INK,4)
  tilt=5 if face=='angry' else -5 if face in ('sad','fear') else 2*s if face=='proud' else 0
  lift=6 if face in ('shock','fear') else 0
  line([(x-s*9,y+1+tilt-lift),(x+s*10,y-1-tilt-lift)],hair,6)
  if extra=='glasses':oval(x,y+16,14,14,None,'#81492c',4)
  if k in (3,8,10,14):oval(x+s*10,y+28,6,3,'#edbaae')
 if extra=='glasses':line([(xx-3,y+15),(xx+3,y+15)],'#704129',3)
 if face in ('shock','fear','talk'):oval(xx,y+37,6,8+4*sin(t*24) if face=='talk' else 8,'#80403b',INK,4)
 else:
  rise=14 if face in ('happy','wink','proud') else -8 if face in ('sad','angry') else 4
  line(curve((xx-9,y+37),(xx,y+37+rise),(xx+11,y+34)),INK,4)
  if rise>8:line([(xx+9,y+32),(xx+13,y+36)],INK,3)
 if k in (4,7,12,14):
  for s in (-1,1):shape(curve((xx,y+26),(xx+15*s,y+20),(xx+24*s,y+37))+[(xx,y+32)],hair,2)
 return im


def actors(img,r,cast,t,grey=False):
 mat,eye,f=r.view;w,h=img.size
 order=[]
 for a in cast:
  x,y,z=(np.asarray(a['pos'])-eye)@mat
  if z>.08:order.append((z,x,y,a))
 for z,x,y,a in sorted(order,key=lambda v:-v[0]):
  height=int(f*a.get('height',1.85)/z*480/440)
  if height<3 or height>4*h:continue
  width=round(height*.75);px=round(w/2+x*f/z-width/2);py=round(h/2-y*f/z-height*458/480)
  left=max(0,px);top=max(0,py);right=min(w,px+width);bottom=min(h,py+height)
  if left>=right or top>=bottom:continue
  card=sprite(a['name'],t,a.get('action','idle'),a.get('face','calm'),a.get('phase',0),a.get('look',0),a.get('amount',1))
  if a.get('flip'):card=card.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  card=card.resize((width,height),Image.Resampling.LANCZOS).crop((left-px,top-py,right-px,bottom-py))
  visible=(r.depth[top:bottom,left:right]<=1/z+1e-6)
  mask=Image.fromarray((np.asarray(card.getchannel('A'))*visible).astype('uint8'))
  img.paste(card.convert('L').convert('RGB') if grey else card.convert('RGB'),(left,top),mask)
  region=r.depth[top:bottom,left:right];region[np.asarray(mask)>127]=1/z
 return img

def finish(img,t,weather=None,glow=.12,seed=27):
 w,h=img.size
 if glow:
  small=img.resize((w//4,h//4))
  bright=small.point(lambda k:max(0,k-170)*2).filter(ImageFilter.GaussianBlur(w/130))
  img=Image.blend(img,ImageChops.screen(img,bright.resize((w,h))),glow)
 if weather:
  d=ImageDraw.Draw(img,'RGBA');rng=random.Random(seed)
  for j in range(135):
   s=rng.uniform(.5,1.5);x=w*((rng.random()+.05*t*s)%1);y=h*((rng.random()+t*s*(.74 if weather=='rain' else .125))%1)
   if weather=='rain':d.line((x,y,x-w*.006,y+h*.025),(201,231,255,100),max(1,w//480))
   else:
    rad=max(1,w*s/300);d.ellipse((x-rad,y-rad,x+rad,y+rad),(255,255,255,165))
 return img

@lru_cache(24)
def font(sz):
 for name in [str(Path(__file__).with_name('Montserrat.ttf')),'DejaVuSans-Bold.ttf','arial.ttf']:
  try:
   f=ImageFont.truetype(name,sz)
   try:f.set_variation_by_name('Bold')
   except (OSError,ValueError,AttributeError):pass
   return f
  except OSError:pass
 return ImageFont.load_default()

def caption(img,words,t):
 w,h=img.size;d=ImageDraw.Draw(img)
 for item in words:
  if item['start']<=t<item['end']:
   txt=item['word'];size=int(w*.104)
   while size>10 and d.textlength(txt,font=font(size))>w*.88:size-=2
   d.text((w//2,int(h*.855)),txt,font=font(size),anchor='mm',fill='#ffe17a',stroke_width=max(1,w//110),stroke_fill=INK)
   break
 return img
