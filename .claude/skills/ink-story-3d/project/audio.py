# original score + sound effects, synthesised here; ducked under the narration
import numpy as np,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
sr=48000;VO=json.load(open('src/voice.json'));C=VO['cut'];X=VO['T'];D=VO['END'];n=int(D*sr);R=np.random.default_rng(3);T=np.arange(n)/sr
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x)
lp=lambda x,a,o=2:sosfilt(butter(o,a,'low',fs=sr,output='sos'),x);hp=lambda x,a,o=2:sosfilt(butter(o,a,'high',fs=sr,output='sos'),x)
M=np.zeros((n,2));F=np.zeros((n,2))
def put(B,t,s,g=1,pan=0):
    i=int(t*sr);s=s[:max(0,n-i)]
    if i<0 or not len(s):return
    a=(pan+1)*np.pi/4;B[i:i+len(s),0]+=s*g*np.cos(a);B[i:i+len(s),1]+=s*g*np.sin(a)
hz=lambda m:440*2**((m-69)/12)
def lute(m,d=1.6,b=.5):
    f=hz(m);p=int(sr/f);N=int(d*sr);x=R.uniform(-1,1,p);x=np.convolve(np.r_[x,x,x],np.ones(5)/5,'same')[p:2*p];x-=x.mean();o=np.zeros(N);y=x.copy()
    for k in range(0,N,p):
        s=y[:N-k];o[k:k+len(s)]=s;y=.996*(.5*y+.5*np.roll(y,1))*(.999)
    o*=np.exp(-np.arange(N)/sr*1.4);return lp(o,3800)*np.minimum(1,(N-np.arange(N))/900)
def strg(m,d,a=.5):
    t=np.arange(int(d*sr))/sr;f=hz(m);v=1+.004*np.sin(6.283*5.1*t+m)*np.minimum(1,t/.6);o=0
    for q in(-.004,0,.0045):
        ph=6.283*np.cumsum(f*(1+q)*v)/sr;o=o+sum(np.sin(k*ph+q*900)/k**1.25 for k in range(1,9))
    return lp(o/9,2300)*np.minimum(1,t/a)*np.minimum(1,(d-t)/.7)
def drum(f=62,d=.6):
    t=np.arange(int(d*sr))/sr;return np.sin(6.283*(f*t+20*(1-np.exp(-t*22))/22*2))*np.exp(-t*8)+.25*lp(R.normal(size=len(t)),900)*np.exp(-t*40)
def flute(m,d):
    t=np.arange(int(d*sr))/sr;f=hz(m);ph=6.283*np.cumsum(f*(1+.005*np.sin(6.283*5*t)*np.minimum(1,t/.4)))/sr;return(np.sin(ph)+.28*np.sin(2*ph)+.09*np.sin(3*ph)+.05*bp(R.normal(size=len(t)),f*.8,f*1.8))*np.minimum(1,t/.07)*np.minimum(1,(d-t)/.15)
# D dorian, 104 bpm, key and tempo of the opening cue. sections follow the story: craft, sale, bridge, night, tension
bt=60/103.7;ch={'Dm':[50,57,62,65],'C':[48,55,60,64],'G':[43,55,59,62],'Am':[45,57,60,64],'Bb':[46,58,62,65],'A':[45,57,61,64]}
def arp(t0,t1,seq,g,pat=(0,2,1,3,2,1,3,2),half=.5):
    t=t0;i=0
    while t<t1-.05:
        c=ch[seq[int((i*half)//4)%len(seq)]];put(M,t+R.uniform(0,.008),lute(c[pat[i%8]]+(12 if pat[i%8]else 0)),g*(1.15 if i%4==0 else .85),(-1)**i*.35);t+=bt*half;i+=1
def pad(t0,seq,l,g,o=0):
    for i,c in enumerate(seq):
        for k,m in enumerate(ch[c]):put(M,t0+i*l,strg(m+o,l+.8,.7),g*(.8 if k else 1.1),(k-1.5)*.35)
def ring(fs,d,dec):
    t=np.arange(int(d*sr))/sr;return sum(a*np.sin(6.283*f*t+i)*np.exp(-t*dec*(1+i*.35)) for i,(f,a) in enumerate(fs))
clang=lambda k=1:ring([(1180*k,1),(2710*k,.7),(4120*k,.5),(5630*k,.35),(7480*k,.2)],1.0,6)+hp(R.normal(size=int(sr)),2500)*np.exp(-np.arange(sr)/sr*90)*.8
def popS(f0,f1,d=.13):
    t=np.arange(int(d*sr))/sr;f=f0+(f1-f0)*t/d;return np.sin(6.283*np.cumsum(f)/sr)*np.sin(np.pi*np.minimum(1,t/d))**.6
sh=lambda f,d=1.1:ring([(f,1),(f*1.5,.6),(f*2.01,.5),(f*2.52,.3)],d,4)*np.minimum(1,np.arange(int(d*sr))/600)
def whoosh(d,a,b):
    N=int(d*sr);x=R.normal(size=N);q=np.arange(N)/N;return(lp(x,a)*(1-q)+bp(x,a,b)*q)*np.sin(np.pi*q)**2

wood=lambda f,d=.09:ring([(f,1),(f*2.3,.5),(f*3.9,.25)],d,45)
nz=lambda N:R.normal(size=N)
def pizz(m,g=1):return lute(m,.55)*np.exp(-np.arange(int(.55*sr))/sr*5)*g
# 1: craft, sale, carts, quarrel - the licensed opening cue (ElevenLabs Music)
# mus/a.wav = a licensed instrumental at 48 kHz stereo; without it a plucked arpeggio is synthesised
import os
MA=np.zeros((n,2));s0,s3=X['s0'],X['s3']
def cue(a0,t0,t1,fi,fo):# a piece of the cue with soft ends
    m=int((t1-t0)*sr);A=a[int(a0*sr):int(a0*sr)+m].copy();q=int(fi*sr);A[:q]*=np.linspace(0,1,q)[:,None];q=int(fo*sr);A[-q:]*=np.linspace(1,0,q)[:,None];i=int(t0*sr);MA[i:i+len(A)]+=A
if os.path.exists('mus/a.wav'):
    a=wavfile.read('mus/a.wav')[1]/32768.;cue(0,0,s0+.25,.001,.3);cue(s0,s3,C[6]+.12,.03,.7)
else:
    keep=M;M=MA;arp(0,s0,['Dm','C','Dm','A'],.2);arp(s3,C[6],['Dm','C','Dm','A'],.2);M=keep;MA*=.10/(np.sqrt((MA[:int(s0*sr)]**2).mean())+1e-9)
# 2: armies at dawn, trust, hesitation, fear
b0=C[6];b1=X['t2'];b2=X['t3'];b3=C[8]
seq=['Dm','Dm','Bb','C'];l=4*bt
k=0
while b0+k*l<b2-.3:
    c=seq[k%4];d=min(l,b2-b0-k*l);g=.10 if b0+k*l<b1 else .05
    pad(b0+k*l,[c],d,g,0);pad(b0+k*l,[c],d,g*.5,12);k+=1
k=0
while b0+k*bt/2<b2-.1:
    t=b0+k*bt/2;late=t>=b1
    if not late:
        put(M,t,drum(50 if k%4==0 else 84,.55),(.50 if k%4==0 else .20 if k%2 else .28)*(.8+.2*min(1,(t-b0)/5)),.12*(-1)**k)
        r=ch[seq[int(k/8)%4]][0]-12*(ch[seq[int(k/8)%4]][0]>50);put(M,t,strg(r,bt*.45,.02),.16)
        if k%2:put(M,t+bt/4,drum(92,.3),.12,.3)
    elif k%4==0:put(M,t,drum(47,.6),.34*(1-.5*(t-b1)/(b2-b1)));put(M,t+.19,drum(44,.4),.18)
    k+=1
for t,m,d in[(0,62,1.0),(1.15,69,.55),(1.73,67,.55),(2.3,65,1.6),(4.6,69,1.0),(5.75,70,.5),(6.3,69,.9)]:
    x=strg(m-12,d,.08)+.7*strg(m,d,.08)+.35*flute(m-12,d);put(M,b0+.1+t,x,.11)
tr=lambda m,d:strg(m,d,.6)*(.6+.4*np.sin(np.arange(int(d*sr))/sr*6.283*11))
put(M,b1,tr(57,b2-b1),.10);put(M,b1,tr(64,b2-b1),.06,.3)
put(M,b2+.27,drum(44,1.0),.6);pad(b2,['A'],b3-b2,.11);put(M,b2,tr(69,b3-b2),.07,-.3);put(M,b2,tr(70,b3-b2),.05,.3)
for k in range(5):put(M,b2+.62+k*.27,drum(48,.5),.34*(1-.1*k))
# 3: tiptoeing night, whisper, knock
c0=b3;c1=X['kn'];prog=['Dm','Dm','Gm','A'];ch['Gm']=[43,58,62,67]
k=0
while c0+k*bt/2<c1-.1:
    t=c0+k*bt/2;c=ch[prog[(k//8)%4]];q=k%8;wk=C[10]<=t<C[11];hush=t>=C[11]
    if q in(0,4):put(M,t,pizz(c[0]-(12 if c[0]>50 else 0)+12*(q==4)),.42 if not hush else .30,-.2)
    if q in(2,3,6) or(wk and q in(1,5,7)):put(M,t,pizz(c[1+(q+k//8)%3]+12),.24 if not hush else .15,.3)
    if q==3 and not hush:put(M,t+.0,pizz(c[3]+24),.10,.45)
    if wk:put(M,t,drum(120,.12),.05)
    k+=1
for t,m,d in[(.3,74,.5),(1.45,73,.5),(2.05,74,.9),(4.7,77,.4),(5.25,76,.4),(5.8,73,.9)]:put(M,c0+t,flute(m-12,d),.05,.25)
pad(c0,['Dm','Gm','Dm','A'],(c1-c0)/4,.030)
put(M,C[11],tr(62,c1-C[11]),.04)
bst=X['burst'];pad(c1,['A'],bst-c1,.06);put(M,c1,tr(69,bst-c1)*np.linspace(.2,1,int((bst-c1)*sr)),.10)
# 4: brass-like shock, then the test and the open question
for m in(38,45,50,56,62,68):put(M,bst,strg(m,2.4,.03)*np.exp(-np.arange(int(2.4*sr))/sr*1.3),.17)
put(M,bst,drum(42,1.2),.8)
d0=C[12];d1=X['ask'];t=bst+1.2
while t<d1:
    k=clip=np.clip((t-bst)/(d1-bst),0,1);put(M,t,drum(47,.5),.22+.16*k);put(M,t+.16,drum(44,.4),.13+.08*k);t+=.80-.36*k
for i,m in enumerate([38,45,50,53,57,61]):put(M,d0-1.6+i*.75,strg(m,d1-d0+1.6-i*.75,1.2),.05+.010*i,(i%2*2-1)*.3)
x=tr(69,d1-d0);put(M,d0,x*np.linspace(.15,1,len(x)),.09)
pad(d1,['Dm','Gm','A'],(D-d1)/3,.055);put(M,d1+4.2,strg(69,D-d1-4.2,.5),.05)
for i,(b,m) in enumerate([(0,50),(1,65),(1.5,69),(2,74),(3,73),(4,43),(5,67),(5.5,70),(6,74),(7,72),(8,45),(9,64),(9.5,69),(10,73)]):put(M,d1+.1+b*bt*.9,pizz(m,1) if m>50 else lute(m-0,1.2),.30 if m<=50 else .24,(-1)**i*.3)
put(M,D-1.1,lute(62,1.1),.30);put(M,D-1.1,lute(69,1.1),.22)
# the pause: the tune stops, a light plucked vamp under the smith's line
for i,m in enumerate([62,69,74,69,65,69,77,69,62,69,74,69,65,69,77,69]):
    t=s0+.35+i*bt/2
    if t<s3-.25:put(M,t,pizz(m),.16,(-1)**i*.3)
# --- effects on the picture
put(F,X['s1']-.13,popS(320,760,.12),.20);put(F,X['click'],wood(900,.06),.30);put(F,X['click']+.015,wood(1500,.05),.18)
for q in(.10,.24,.38):put(F,X['click']+q,sh(2093,.8),.055,.15)
for i,t in enumerate([.22,1.32,2.62]):put(F,t,clang(.92+.04*(i%2)),.18,.05);put(F,t,drum(120,.2),.2)
# cock crow for "the next day", drawn from a gliding reed tone
N=int(.95*sr);t=np.arange(N)/sr;fr=np.interp(t,[0,.12,.2,.34,.42,.8,.95],[520,760,640,900,980,930,600]);am=np.interp(t,[0,.02,.13,.16,.2,.32,.36,.4,.75,.95],[0,1,1,.1,1,1,.2,1,.9,0]);ph=6.283*np.cumsum(fr*(1+.012*np.sin(t*60)))/sr
put(F,C[1]+.12,bp(sum(np.sin(k*ph)/k for k in range(1,7)),500,4200)*am,.030,.35)
put(F,C[2]+.95,whoosh(.62,500,4200),.55,.2);put(F,C[2]+1.72,whoosh(.5,400,2200),.16,-.2);put(F,C[2]+1.55,drum(140,.15),.10)
for b in(C[4]+.65,X['red']+.5):
    for i in range(9):put(F,b+i*.045+R.uniform(0,.02),ring([(4200+R.uniform(-600,900),1),(6900,.5)],.25,22),.055,0)
    put(F,b,drum(110,.2),.18)
def cart(t0,t1,g,p0,p1,hoof):
    N=int((t1-t0)*sr);t=np.arange(N)/sr;e=np.minimum(1,t/.15)*np.minimum(1,(t1-t0-t)/.15);r=lp(nz(N),260)*(.7+.3*np.sin(t*19))+.3*bp(nz(N),400,1400)*(np.sin(t*31)>.6);put(F,t0,r*e,.55*g,(p0+p1)/2)
    for q in np.arange(t0+.03,t1-.05,.09):put(F,q+R.uniform(0,.03),wood(R.uniform(260,520)),.05*g*R.uniform(.4,1),(p0+p1)/2)
    if hoof:
        for i,q in enumerate(np.arange(t0+.02,t1-.04,.25)):
            pp=p0+(p1-p0)*(q-t0)/(t1-t0)
            for dt,f in((0,640),(.035,820)):put(F,q+dt,wood(f+20*(i%2),.12)+.5*drum(150,.12)[:int(.12*sr)],.24*g,pp)
        for q in np.arange(t0+.1,t1-.1,.5):put(F,q,ring([(5200,1),(6100,.6)],.12,30),.02*g,p0)
cart(C[4]+1.40,C[4]+3.05,1,-.25,-.75,0)
for q in np.arange(C[4]+1.0,C[4]+3.0,.331):put(F,q,lp(nz(6000),1000)*np.exp(-np.arange(6000)/700),.22,-.4)
# outdoors: wind and river, army on the march
def bed(t0,t1,g,lo,hi):
    N=int((t1-t0)*sr);t=np.arange(N)/sr;put(F,t0,bp(nz(N),lo,hi)*(.6+.4*np.sin(t*1.3))*np.minimum(1,t/.25)*np.minimum(1,(t1-t0-t)/.25),g,-.1)
for k in range(24):
    t=b0+.06+k*bt/4
    if t<C[7]:put(F,t,lp(nz(4000),1300)*np.exp(-np.arange(4000)/600),.08,R.uniform(-.6,.6));put(F,t+.03,ring([(3300+R.uniform(-900,900),1)],.08,50),.02,R.uniform(-.6,.6))
def crick(t0,t1,g):
    N=int((t1-t0)*sr);t=np.arange(N)/sr;s=sum(np.sin(6.283*f*t)*(np.sin(6.283*r*t+f)>.55) for f,r in((4100,2.9),(4650,2.3)));put(F,t0,lp(s,8000)*np.minimum(1,t/.2)*np.minimum(1,(t1-t0-t)/.3),g,.5)
st=np.pi/8.2# two couriers walking on stone; a foot lands every half cycle of their step phase
for off,g,p in((0,.26,-.2),(1.3/8.2,.17,.3)):
    for q in np.arange(np.ceil((C[10]+off)/st)*st-off,C[11]-.05,st):
        if q>C[10]:put(F,q,lp(nz(6000),1000)*np.exp(-np.arange(6000)/700),g,p);put(F,q+.02,bp(nz(3000),2500,7000)*np.exp(-np.arange(3000)/400),g*.2,p)
kn=X['kn'];put(F,kn+.28,whoosh(.46,500,3800),.55,.2)
for q in(kn-.05,kn+.10):put(F,q,drum(135,.18),.55,.25);put(F,q,wood(310,.12),.35,.25)
put(F,bst-.30,drum(90,.3),.4);put(F,bst,drum(48,.9),1.0,.1);x=lp(nz(int(.7*sr)),2200)*np.exp(-np.arange(int(.7*sr))/sr*13);put(F,bst,x,.75,.1)
N=int(.45*sr);t=np.arange(N)/sr;put(F,bst+.03,bp(np.sign(np.sin(6.283*np.cumsum(70+60*t)/sr)),500,1800)*np.exp(-t*5),.10,.3);put(F,bst+.32,drum(75,.4),.5,.35)
for k in range(4):put(F,bst+.12+k*.2,lp(nz(5000),1100)*np.exp(-np.arange(5000)/800),.22,.1)
def chat(t0,t1,g):
    for t in np.arange(t0,t1,.062):put(F,t+R.uniform(0,.012),ring([(1500+R.uniform(-200,300),1),(2600,.6)],.03,130),.055*g,-.15)
tc=X['touch'];put(F,tc,ring([(3650,1),(5480,.7),(8200,.4)],.5,11),.13,-.05);put(F,tc,drum(180,.1),.12)
fire=lp(R.normal(size=n),420)*.012;cr=np.zeros(n)
for t in np.cumsum(R.exponential(.055,1200)):
    if t<D-.05:
        i=int(t*sr);k=R.integers(60,380);cr[i:i+k]+=(R.normal(size=k)*np.exp(-np.arange(k)/k*5)*R.uniform(.05,.6))[:n-i]
fire=fire+hp(cr,900)*.035;g=np.where((T<C[1])|((T>C[2])&(T<C[3]))|((T>C[4])&(T<C[5]))|(T>C[10]),1.,0.);g=lp(g,6,1);F[:,0]+=fire*g*1.0;F[:,1]+=fire*g*.55
# reverb
N=int(1.7*sr);ir=R.normal(size=(N,2))*np.exp(-np.arange(N)/sr*4.2)[:,None];ir=np.stack([lp(hp(ir[:,c],200),4500) for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
MUS=10**(-6.5/20)
wet=lambda B,a:B+a*np.stack([fftconvolve(B[:,c],ir[:,c])[:n] for c in(0,1)],1)
M=wet(M,.38);F=wet(F,.08)
vs,v=wavfile.read('voice48.wav');v=v/32768.;V=np.zeros(n);V[:min(n,len(v))]=v[:n];V=hp(V,75);V=V+.12*bp(V,2500,6000);V/=np.abs(V).max()
e=np.sqrt(np.maximum(lp(V**2,5,1),0));k=np.clip(e/.09,0,1);k=np.maximum(lp(k,2.5,1),0)
rm=lambda x:np.sqrt((x**2).mean())
M=np.tanh(M/np.abs(M).max()*1.7);i0=int(b0*sr);M*=rm(MA[:int(16*sr)])/rm(M[i0:int(b1*sr)]);M=MA+M
kp=[];gp=[]
SEC=[(0,C[4],-22.5,'craft'),(C[4],C[5],-22.5,'sale'),(C[5],C[6]-.6,-22.5,'quarrel'),(b0,C[7],-21,'armies'),(C[7],b1,-24,'trust'),(b1,b2,-26,'sunset'),(b2,b3,-26.5,'fear'),(C[8],C[10],-29,'night'),(C[10],C[11],-27.5,'yard'),(C[11],kn,-28.5,'whisper'),(kn,bst,-25,'knock'),(bst,d0,-26,'door'),(d0,d1,-27,'test'),(d1,D-.4,-24.5,'question')]
for a,b,L_,_n in SEC:
    z=slice(int(a*sr),int(b*sr));q=10**(L_/20)/(rm(M[z])+1e-9);kp+=[a+.12,b-.12];gp+=[q,q]
M*=np.interp(T,kp,gp)[:,None];M=np.tanh(M*2.2)/2.2*MUS;F*=1.9
mix=M*(1-.55*k)[:,None]+np.tanh(F*1.1)*(.62*(1-.30*k))[:,None]+.86*wet(np.stack([V,V],1),.03)
fd=np.ones(n);m=int(.6*sr);fd[-m:]=np.linspace(1,0,m)**1.5;mix*=fd[:,None];mix*=.92/np.abs(mix).max();wavfile.write('master.wav',sr,(mix*32767).astype(np.int16))
db=lambda x:20*np.log10(rm(x)+1e-9);Mk=M*(1-.55*k)[:,None];Fk=np.tanh(F*1.1)*(.62*(1-.30*k))[:,None]
for a,b,_l,nm in SEC:
    z=slice(int(a*sr),int(b*sr));q=k[z]>.5;print('%-9s voice %.0f music-under-voice %.0f fx %.0f'%(nm,db(V[z][q]*.86) if q.any() else -99,db(Mk[z][q]) if q.any() else db(Mk[z]),db(Fk[z])))
print('len %.3f END %.3f peak %.3f clipped %d'%(len(mix)/sr,D,np.abs(mix).max(),(np.abs(mix)>=1).sum()))
