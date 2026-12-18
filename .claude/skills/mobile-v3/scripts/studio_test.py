from studio import *
from effects import *
from types import SimpleNamespace
def test():
 sheet=Image.new('RGB',(880,1120),'#efdebb');d=ImageDraw.Draw(sheet)
 for i,n in enumerate(CAST):
  x=i%4*220;y=i//4*280
  card=sprite(n,.43,ACTIONS[i%len(ACTIONS)],FACES[i%len(FACES)])
  card=card.resize((180,240),Image.Resampling.LANCZOS)
  sheet.paste(card,(x+20,y),card)
  d.text((x+110,y+243),n,font=font(18),anchor='mm',fill=INK)
  for action in ACTIONS:
   for face in FACES:assert sprite(n,.3,action,face).getbbox()
 for kind in ('car','tree','tower','crate','lamp','bench'):
  m=prop(kind);points,c=join(m,instance(m,(0,1,2),.5))
  assert len(c)==len(points)>0 and np.isfinite(points).all()
 img=Image.new('RGB',(180,320),'black')
 r=SimpleNamespace(view=(np.eye(3),np.zeros(3),250),depth=np.ones((320,180)))
 cast=[dict(name='artist',pos=(0,0,4))]
 assert not actors(img.copy(),r,cast,0).getbbox()
 r.depth.fill(0)
 assert actors(img.copy(),r,cast,0).getbbox()
 assert caption(img.copy(),[dict(start=0,end=1,word='O‘ZBEK')],.5).getbbox()
 for mode in ('fade','flash','wipe'):
  assert transition(img,sheet.resize(img.size),.5,mode).getbbox()
 assert finish(img.copy(),1,'rain').getbbox()
 print('All',len(CAST)*len(ACTIONS)*len(FACES),'sprite combinations, 6 props, layering, transitions, weather and text OK')
 return sheet
if __name__=='__main__':
 import sys
 sheet=test()
 if len(sys.argv)>1:sheet.save(sys.argv[1])
