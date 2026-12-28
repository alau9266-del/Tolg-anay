# cues.py [film.json] [cues.json] : sections and effects of the painted-horse film from the picture starts and word times.
# Run again whenever film.json changes, then horse_audio.py. t = seconds inside the picture; w(n,'word') = when that word starts there.
import json,sys
A=sys.argv[1:];F=json.load(open((A+['film.json'])[0]));S={n:(a,b)for n,a,b,_ in F['shots']};END=F['end'];POST=.5;C=[]
def w(n,word,j=1,end=0):
    a,b=S[n]
    for g in F['g']:
        for q in g['w']:
            if a-.02<=q[1]<b and q[0]==word:
                j-=1
                if not j:return q[1+end]-a
    raise SystemExit('picture %s: word %r not found - fix cues.py'%(n,word))
def c(n,t,name,g=1,d=None,*more):
    T=S[n][0]+max(0,t);x=[round(T,3),name,g]
    if d is not None:x.append(round(d,3))
    C.append(x+[round(m,3)for m in more])
# hooves follow the drawn legs: ph = the phase of the picture (h.pics.js); drawn gallop groups land from .35 of the cycle, walk hooves on quarters
G,W=.50,1.12
def run(n,name,ph,g,t0=0,t1=None,T=G):t1=(S[n][1]-S[n][0])if t1 is None else t1;c(n,t0,name,g,t1-t0,T,((ph+t0/T-(.35 if T==G else 0))%1))
L=lambda n:S[n][1]-S[n][0]

c(1,0,'brush',.8,.36,1);c(1,.87,'brush',1,.78,1);c(1,2.12,'brush',.9,.78,1);c(1,1.80,'drip',.7)          # stroke times of MS.paint: 1.25 s apart, film starts .45 s in
c(0,.22,'sub_pop',1.5);CL=1.05;c(0,CL,'sub_click');c(0,CL+.02,'sub_bell',1.4)
c(2,0,'whoosh_soft',1,.42);c(2,.32,'horse_snort',.8)
run(3,'hooves_gallop',.05,.8)
c(5,w(5,'horse,'),'coins',1,.55)
c(8,w(8,'who')-.05,'horse_snort',.85)
c(9,w(9,'everything'),'coins',1,.5)
c(12,.12,'thunder',.9,2.6)
c(14,0,'gate_open',1,.9);run(14,'hooves_pack',.82,1.2,.10)
run(15,'hooves_gallop',.36,.9);c(15,w(15,'waving'),'crowd_cheer',.6,L(15)-w(15,'waving')+.15)
N=w(16,'nose.');run(16,'hooves_gallop',.06,.9,0,N-.05);c(16,N,'drop_nose',1.1);run(16,'hooves_gallop',.06,.4,N+.35)
C.append([round(S[17][0],3),'rain',1.1,round(S[24][0]-S[17][0]+.10,3)])
run(17,'hooves_mud',0,.9);run(18,'hooves_mud',.15,.8,T=W);c(18,w(18,'finish'),'ribbon');c(18,w(18,'finish')+.08,'crowd_cheer',.8,L(18)-w(18,'finish'))
c(19,w(19,'grabs'),'guards_grab',1.25)
run(20,'hooves_mud',.35,.45,T=W);run(21,'hooves_mud',.62,.45,T=W);run(22,'hooves_mud',.2,.45,T=W)
c(20,.38,'reveal_hit');c(21,.03,'reveal_hit2');c(22,w(22,'zebra!'),'reveal_hit3');c(22,w(22,'zebra!')+.30,'crowd_gasp',1.2)
c(23,.30,'flag_flap',.8,1.2);c(23,w(23,'Disqualified!')-.34,'whistle',.9,.40)
run(24,'hooves_walk',.3,1.1,T=W)
c(25,w(25,'cup,'),'cup_shine',1.1);c(25,w(25,'cup,')+.05,'crowd_cheer',.8,2.6);c(25,w(25,'money.'),'coins',1.1,.8)
C.append([round(END,3),'end_hit',1])

s=lambda n,t=0:round(S[n][0]+t,3)
sec=dict(sly=0,sub=s(0),sly2=s(2),cheeky=s(4),sly3=s(5),tense=s(12),race=s(14),stop=s(16,N),wash=s(17),reveal=s(19),reveal2=s(20),reveal3=s(21),reveal4=s(22),sly4=s(23),warm=s(24),win=s(25,w(25,'cup,')))
# the storm music starts where the judge sees the paint
sec['tense']=s(11,w(11,'Is'))
C.sort(key=lambda x:x[0]);json.dump(dict(dur=round(END+POST,3),last_hit=round(END,3),voice_clean=False,sections=sec,cues=C),open((A+['','cues.json'])[1]or'cues.json','w'),indent=0)
print(len(C),'cues,',len(sec),'sections,',round(END+POST,3),'s')
