# original score + sound effects, synthesised here, under the narration
import numpy as np,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;VO=json.load(open('src/voice.json'));D=VO['END'];n=int(D*sr);R=np.random.default_rng(3);T=np.arange(n)/sr
import re
nm=lambda s:re.sub(r"[^a-z0-9']",'',s.lower());WT=lambda w,k=0:[q for q in VO['W'] if nm(q[0])==w][k][1]
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x);lp=lambda x,a,o=2:sosfilt(butter(o,a,'low',fs=sr,output='sos'),x);hp=lambda x,a,o=2:sosfilt(butter(o,a,'high',fs=sr,output='sos'),x)
M=np.zeros((n,2));F=np.zeros((n,2));nz=lambda d:R.normal(size=int(d*sr));tt=lambda d:np.arange(int(d*sr))/sr
def put(B,t,s,g=1,pan=0):
    i=int(t*sr);s=s[:max(0,n-i)]
    if i<0 or not len(s):return
    a=(pan+1)*np.pi/4;B[i:i+len(s),0]+=s*g*np.cos(a);B[i:i+len(s),1]+=s*g*np.sin(a)
hz=lambda m:440*2**((m-69)/12)
def ring(fs,d,dec):t=tt(d);return sum(a*np.sin(6.283*f*t+i)*np.exp(-t*dec*(1+i*.25)) for i,(f,a) in enumerate(fs))*np.minimum(1,t/.0015)
# --- score: a soft pluck running up and down like a wave, warm low notes, no drums
from functools import lru_cache
@lru_cache(None)
def pl(m,d=1.5):
    t=tt(d);f=hz(m);return(np.sin(6.283*f*t+.8*np.exp(-t*9)*np.sin(6.283*2*f*t))*np.exp(-t*3.4)+.22*np.sin(6.283*2*f*t)*np.exp(-t*7)+.05*np.sin(6.283*4*f*t)*np.exp(-t*18))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.1)
@lru_cache(None)
def lowp(m,d):
    t=tt(d);f=hz(m);return(np.sin(6.283*f*t)+.35*np.sin(6.283*2*f*t+.4)+.10*np.sin(6.283*3*f*t))*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.6)
CH={'Dm':[38,50,57,62,65,69,74],'Gm':[43,55,58,62,67,70,74],'Bb':[46,53,58,62,65,70,74],'C':[36,52,55,60,64,67,72],'A':[45,52,57,61,64,69,73],'Am':[45,52,57,60,64,69,72],'F':[41,53,57,60,65,69,72]}
seq='Dm Dm Gm Dm Bb C Dm A Dm Gm Dm Dm Gm Bb Am Dm Dm Gm C Dm Bb Gm A Dm Dm Gm Dm C Bb Gm A Dm'.split()
WV=[1,2,3,4,5,6,5,4,3,2,3,4,5,4,3,2];b=D/ (len(seq)*8)
kb=lambda t,L:np.interp(t,[a for a,_ in L],[g for _,g in L])
drop,stop,c12,c16,sq,c17,c18,c20,crk=WT('drops'),WT('stops'),WT('turns'),WT('blood'),WT('squeezed'),WT('like'),WT('ball',1),WT('until',1),WT('cracking')
LV=[(0,1.05),(WT('gone')-.02,1.1),(WT('gone')+.1,.45),(WT('behind')-.1,.55),(WT('behind')+.5,1),(WT('first'),.72),(WT('but')-.3,.75),(drop,1),(WT('darker'),.85),(WT('hands'),.40),(stop,.35),(stop+.6,.6),(c12,1),(WT('down',1),.9),(WT('pitch'),.65),(c16,.85),(sq,1.05),(c17,.9),(WT('squeezing'),1.15),(c18,.95),(c20,1),(crk,1.1),(WT('shook')-.05,.6),(WT('shook')+.05,1.1),(D,.7)]
for k in range(len(seq)*8):
    t=k*b;c=CH[seq[k//8]];g=kb(t,LV)
    if seq[k//8]:
        if k%8==0:put(M,t,lowp(c[0]+(12 if c[0]<40 else 0),b*8+.5),.42*g);put(M,t,lowp(c[1],b*8+.4),.16*g,-.2)
        sw=.72+.28*np.sin(2*np.pi*k/16-1.2);h=.004*R.uniform(0,1);put(M,t+h,pl(c[WV[k%16]]),.50*g*sw,.45*np.sin(k*.39))
        if k%2==0 and g>.7:put(M,t+h+b/2,pl(c[WV[(k+5)%16]]),.18*g*sw,-.45*np.sin(k*.39))
# --- effects, only what can be seen
def thud(f=70,d=.4):t=tt(d);return np.sin(6.283*(f*t+f*.35*(1-np.exp(-t*26))/26*2))*np.exp(-t*11)+.25*lp(nz(d),700)*np.exp(-t*30)
def clank(f,d=.7,dec=8):return ring([(f,1),(f*1.51,.7),(f*2.37,.5),(f*3.73,.3),(f*5.1,.15)],d,dec)+.4*np.r_[hp(nz(.02),2500)*np.linspace(1,0,int(.02*sr)),np.zeros(int(d*sr)-int(.02*sr))]
def creak(d,f0,f1,g=1):
    t=tt(d);f=np.interp(t,[0,d],[f0,f1])*(1+.05*np.sin(t*23));ph=np.cumsum(f)/sr;x=((ph%1)<.12).astype(float)-.12;x=bp(x,350,2600)+.5*bp(x,900,1500);return x*np.sin(np.pi*np.minimum(1,t/d))**.6*g*2
def pop(f0,f1,d):t=tt(d);return np.sin(6.283*np.cumsum(np.interp(t,[0,d],[f0,f1]))/sr)*np.sin(np.pi*t/d)**.7
def bub(a,b_,rate,g,lo=350,hi=1100):
    t=a
    while t<b_:
        f=R.uniform(lo,hi);put(F,t,pop(f,f*R.uniform(1.3,1.8),R.uniform(.03,.07)),g*R.uniform(.4,1),R.uniform(-.6,.6));t+=R.exponential(1/rate)
def splash(t,g):q=tt(.9);put(F,t,bp(nz(.9),300,3800)*np.minimum(1,q/.02)*np.exp(-q*5.5),g);put(F,t,thud(55,.5),g*.8);bub(t+.12,t+1.1,20,g*.22)
def paper(t,g):
    for k in range(4):q=tt(.05);put(F,t+k*.022,bp(nz(.05),900,5000)*np.exp(-q*70),g*(1-.2*k))
    put(F,t,thud(130,.15),g*.8)
def stepw(t,g,p=0):put(F,t,thud(105,.12),g,p);put(F,t,bp(nz(.03),500,1800)*np.linspace(1,0,int(.03*sr)),g*.5,p)
def fizz(a,b_,g,lo=3200):
    d=b_-a;q=tt(d);x=hp(nz(d),lo)*(.6+.4*np.abs(lp(nz(d),40)*8).clip(0,1));put(F,a,x*np.minimum(1,q/.03)*np.minimum(1,(d-q)/.25),g)
w=WT;op=.62
put(F,.02,creak(.5,38,62),.30,.1);put(F,op,clank(210,.6,9),.30);put(F,op,thud(60),.6);put(F,op+.12,creak(.5,30,48),.22,-.3)
q=tt(.5);put(F,op+.02,bp(nz(.5),260,2600)*np.minimum(1,q/.015)*np.exp(-q*8),.12)
g_=w('gone');put(F,g_+.62,thud(92,.3),.55,-.2);put(F,g_+.98,thud(74,.4),.85,.1);put(F,g_+.74,thud(110,.2),.30);put(F,g_+.92,thud(100,.2),.30,.2);put(F,g_+.60,clank(1300,.35,14),.10,.1);put(F,g_+1.12,clank(1500,.25,18),.13,.2);put(F,g_+1.27,clank(1650,.15,26),.06,.2)
for k in range(4):stepw(4.18+k*.29,.32,.5-.15*k)
put(F,5.69,creak(.34,44,66),.13);put(F,6.01,clank(250,.5,10),.20,.1)
for k in range(5):stepw(5.38+k*.29,.26,-.1)
paper(6.90,.55);paper(7.58,.30);paper(8.38,.55)
c6=w("there's");
for k in range(3):stepw(c6+.10+k*.36,.38-.03*k,.6-.15*k)
f3=w('for');put(F,f3,clank(620,.5,11),.22,.1)
for k in(1,2):put(F,f3+k*.34,clank(560,.3,16),.09/k,.1)
bk=w('bucks');paper(bk-.03,.55)
h=w('opens');put(F,h-.22,clank(260,.5,9),.30);put(F,h-.20,creak(.34,34,60),.24);put(F,h+.10,thud(62),.7,-.3);put(F,h+.10,clank(185,.8,7),.30,-.3)
put(F,h+.20,clank(1250,.25,18),.20,-.2);put(F,h+.31,clank(1400,.18,24),.10,-.25)
cl=w('climb')
for k in range(3):stepw(cl-.80+k*.27,.30)
for k in range(5):put(F,cl+.12+k*.25,clank(430+30*(k%2),.3,15),.13,.15*(-1)**k)
put(F,cl+1.40,thud(68,.45),.8);put(F,cl+1.40,clank(230,.6,9),.20)
c9=drop-.10;put(F,c9-.34,clank(150,.9,6),.40);put(F,c9-.34,thud(46,.7),.8);splash(c9-.12,.44);bub(c9+.7,w('darker',1)+.4,11,.10)
put(F,w('darker',1)+.05,creak(.7,22,17),.24,-.2);put(F,w('see'),creak(.8,18,24),.16,.25)
put(F,stop-.02,thud(45,.8),.95);put(F,stop-.02,clank(135,1.0,6),.34);put(F,stop+.17,thud(88,.3),.5,-.2)
for k in(.28,.42):put(F,stop+k,clank(2400,.05,60),.14)
bo=w('bottom');put(F,bo+.10,clank(240,.6,9),.28);put(F,bo+.12,creak(.3,40,28),.20);bub(bo+.62,c12-.2,13,.10,500,1400)
put(F,c12-.04,clank(1050,.3,17),.24,-.1);put(F,c12-.04,thud(150,.14),.45);put(F,c12+.12,clank(1180,.2,22),.10,-.1)
dn=w('down',1);T0=w('ship')+1.10;put(F,T0-.03,clank(230,.45,12),.20,.2);put(F,T0,lp(thud(80,.3),500),.35,.2);splash(dn+.34,.36);bub(dn+.9,w('so')-.1,9,.09);put(F,dn+1.82,lp(thud(58,.5),400),.8,-.3);put(F,dn+1.82,lp(clank(210,.7,8),900),.30,-.3)
s=w('so')-.05;bub(s,s+2.4,6,.07);put(F,s+.60,thud(64,.4),.8,.2);put(F,s+.60,clank(270,.6,9),.34,.2)
for x in(.85,1.18,1.51,1.84):
    for k in range(5):put(F,s+x-.10+k*.028,clank(1500+60*k,.05,60),.13,.2)
    put(F,s+x+.05,clank(520,.2,20),.12,.2)
bub(s+2.45,c16-.15,18,.12)
for a in np.arange(c16,c16+1.8,.62):put(F,a,lp(thud(52,.3),240),.75);put(F,a+.20,lp(thud(46,.3),240),.50)
put(F,sq+.03,thud(58,.4),.55);put(F,w('hard')+.02,thud(50,.5),.7)
bub(w('pushed')-.05,c17-.05,30,.10,500,1900)
c7=c17-.05
for k in range(10):t=c7+.42+k*.092;q=tt(.07);put(F,t,bp(nz(.07),700,2600)*np.sin(np.pi*q/.07)**2,.16*(1-.03*k),.1*(-1)**k)
put(F,c7+1.42,clank(1900,.12,35),.26);fizz(c7+1.44,w('squeezing')-.1,.055);fizz(w('squeezing')-.12,c18-.24,.10);put(F,w('squeezing'),clank(900,.18,30),.10);bub(c7+1.5,c18-.3,16,.05,900,2400)
lk=w('locks');put(F,lk+.03,thud(44,.8),1.1);put(F,lk+.03,clank(140,1.1,6),.44);put(F,lk+.24,clank(380,.3,14),.24,.2)
cr=w('crawl')
for k in range(5):put(F,cr+.05+k*.286,thud(120,.14),.40,-.3+.12*k);put(F,cr+.05+k*.286,clank(300,.2,22),.06,-.3+.12*k)
va=w("they've")-.05+.46;put(F,va,clank(640,.22,20),.22,.2);put(F,va,thud(120,.12),.30,.2);ga=w('gas',1);t=w("they've")+.2
while t<c20-.12:
    q=tt(.16);put(F,t,bp(nz(.16),900,5200)*np.sin(np.pi*q/.16)**1.5,.13,.25);put(F,t+.15,thud(110,.1),.20,.3);t+=.3307
c2=c20-.05
def crinkle(t,d,g):
    for k in range(int(d*42)):q=tt(.012);put(F,t+R.uniform(0,d),hp(nz(.012),2200)*np.exp(-q*280),g*R.uniform(.3,1),-.35)
crinkle(c2+.38,.38,.30);h2=w('hard',1);crinkle(h2-.05,.3,.34);put(F,h2,creak(.6,20,14),.20)
o3=w('opens',2)
for k in range(2):put(F,o3+k*.34,creak(.30,52+8*k,78),.20,.1)
fizz(crk-.05,w('shook'),.075,2400);bub(crk+.05,w('shook'),14,.06,500,1500)
for k in range(16):put(F,crk+.1+k*.098,clank(330+R.uniform(-40,40),.12,30),.05+.004*k,.1*(-1)**k)
sh=w('shook');put(F,sh+.02,thud(40,1.0),1.25);put(F,sh+.02,clank(128,1.3,5),.55);fizz(sh+.03,D-.25,.10,2000)
# --- mix
V=wavfile.read('voice48c.wav')[1]/32768.;V=np.r_[V,np.zeros(n)][:n]
N=int(1.5*sr);ir=R.normal(size=(N,2))*np.exp(-np.arange(N)/sr*4.4)[:,None];ir=np.stack([lp(hp(ir[:,c],220),4200) for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=lambda B,a:B+a*np.stack([fftconvolve(B[:,c],ir[:,c])[:n] for c in(0,1)],1);M=wet(M,.35);F=wet(F,.07)
rm=lambda x:np.sqrt((x**2).mean()+1e-12);db=lambda x:20*np.log10(rm(x));act=np.convolve(np.abs(V),np.ones(sr//10)/(sr//10),'same')>.02
VV=.80*np.stack([V,V],1);vr=rm(VV[act]);M*=vr*10**(-18.5/20)/rm(M[act])
k=lp(act.astype(float),4,1).clip(0,1);F=np.tanh(F*1.3)*.34*(1-.42*k)[:,None];M=np.tanh(M*2)/2*(1+.18*(1-k))[:,None]
mix=VV+M+F;fd=np.ones(n);m=int(.45*sr);fd[-m:]=np.linspace(1,0,m)**1.3;mix*=fd[:,None];mix*=.92/np.abs(mix).max();wavfile.write('master.wav',sr,(mix*32767).astype(np.int16));wavfile.write('out/music.wav',sr,(M/np.abs(M).max()*.8*32767).astype(np.int16))
print('voice %.1f music %.1f effects %.1f (dB, while speaking)'%(db(VV[act]),db(M[act]),db(F[act])),'len',len(mix)/sr)
for a in range(0,62,6):z=slice(a*sr,(a+6)*sr);print(a,'v %.0f m %.0f fx %.0f fxpeak %.0f'%(db(VV[z]),db(M[z]),db(F[z]),20*np.log10(np.abs(F[z]).max()+1e-9)))
