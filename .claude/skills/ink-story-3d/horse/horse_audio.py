# horse_audio.py : original music + effects for the painted-horse film, all synthesised here, mixed under the voice
#   py/bin/python horse_audio.py [cues.json] [voice48.wav] [master.wav]     (voice file may be missing: then no voice)
#   py/bin/python horse_audio.py list                                       (names of effects and music moods)
# cues.json = {"dur":s,"sections":{mood:start,...},"cues":[[seconds,"name",gain],[seconds,"name",gain,length],[seconds,"hooves_gallop",gain,length,cycle,phase],...]}
#   a mood used twice: "sly","sly2"... ; length only matters for the effects marked * in the list ; names, gains: CUES.md
#   [seconds,"duck",depth,length] = music down to nearly nothing (depth 1 = -26 dB); the section "sub" does the same by itself
#   "last_hit":s = second of the last chord of the music (default: about 1.7 s before the end of the last section)
# voice48.wav = finished voice on film time, 48 kHz: only its overall level is set here, no reverb.
#   "voice_clean":true in cues.json = the voice is raw, clean it here with the accepted voice_clean.py settings
# also writes out/music.wav out/fx.wav out/voice.wav (parts exactly as they sit in the master, before the limiter)
import sys,os,re,json,zlib,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter,fftconvolve,resample_poly,stft,istft
from scipy.ndimage import maximum_filter1d,minimum_filter1d,uniform_filter1d
sr=48000;TAU=2*np.pi;R=np.random.default_rng(7)
MUSIC_UNDER=18.0;FX_DIP=4.5;LUFS=-14.0;PEAK=-1.5;VREF=.10;DUCK=26.0   # dB, dB, LUFS, dBTP, voice rms while speaking, dB
def flt(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
bp=lambda x,a,b,o=2:flt(x,[a,b],'band',o);lp=lambda x,a,o=2:flt(x,a,'low',o);hp=lambda x,a,o=2:flt(x,a,'high',o)
tt=lambda d:np.arange(int(d*sr))/sr;nz=lambda d:R.normal(size=int(d*sr));hz=lambda m:440*2**((m-69)/12)
curve=lambda d,P:np.interp(tt(d),[a*d for a,_ in P],[g for _,g in P]);shape=curve
sweep=lambda d,P:np.sin(TAU*np.cumsum(curve(d,P))/sr)
edge=lambda t,d:np.minimum(1,t/.0006)*np.clip((d-t)/.006,0,1)
def ring(fs,d,dec):t=tt(d);return edge(t,d)*sum(a*np.sin(TAU*f*t+i)*np.exp(-t*dec*(1+i*.25))for i,(f,a)in enumerate(fs))*np.minimum(1,t/.0015)
def add(x,t,s,g=1):
    i=int(t*sr);s=s[:max(0,len(x)-i)];x[i:i+len(s)]+=s*g
    return x
def thud(f=70,d=.4,dec=11):t=tt(d);return edge(t,d)*(np.sin(TAU*(f*t+f*.7*(1-np.exp(-t*26))/26))*np.exp(-t*dec)+.25*lp(nz(d),700)*np.exp(-t*30))
def grain(f,d):t=tt(d);return np.sin(TAU*f*t)*np.sin(np.pi*t/d)**2
def wander(d,rate):k=max(4,int(d*rate)+3);return np.interp(np.linspace(0,k-1,int(d*sr)),np.arange(k),R.normal(size=k))     # slow random curve
def sculpt(x,g,w=1024):   # moving filter: g(time column, frequency) -> gain
    f,t,Z=stft(x,sr,nperseg=w,noverlap=w*3//4);y=istft(Z*g(t[None,:],np.maximum(f,20)[:,None]),sr,nperseg=w,noverlap=w*3//4)[1];return np.r_[y,np.zeros(len(x))][:len(x)]
hump=lambda f,c,oct:np.exp(-.5*(np.log2(f/c)/oct)**2)          # one resonance, width in octaves
def glot(f):   # band-limited saw = raw voice; f = pitch curve
    dt=f/sr;p=np.cumsum(dt)%1;y=2*p-1;a=p<dt;b=p>1-dt;u=p[a]/dt[a];y[a]-=2*u-u*u-1;u=(p[b]-1)/dt[b];y[b]-=u*u+2*u+1;return y

# ---------- effects: name -> (default length or None, level in dB against the voice, pan, maker)
def brush(d,n=None):   # each stroke: bristles over a wet board, pitch of the hiss rises then falls, a little wet smack where it lands
    x=np.zeros(int((d+.2)*sr));n=int(n or max(1,round(d/.46)));L=d/n
    for k in range(n):
        q=L*.90;c=curve(q,[(0,800),(.45,1900+300*(k%2)),(1,1000)]);T=tt(q);b=nz(q)*(1+.55*np.clip(lp(nz(q),90)/.045,-1.5,1.5))
        s=sculpt(b,lambda t,f:hump(f,np.interp(t,T,c),.55)+.5*hump(f,420,.4));s*=shape(q,[(0,0),(.10,1),(.55,.75),(.85,.5),(1,0)]);add(x,k*L,s,(1,.8)[k%2])
        add(x,k*L+.01,sweep(.07,[(0,300),(1,620)])*np.sin(np.pi*tt(.07)/.07)**2,.30*np.abs(s).max())
    return x
def drip1(f=900):d=.13;t=tt(d);return np.sin(TAU*np.cumsum(f*(1+.9*(t/d)**1.5))/sr)*np.exp(-t*34)*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.02)
def drip(d):
    x=np.zeros(int((d+.25)*sr));t=0
    while t<max(d,.01)-.005:add(x,t,drip1(R.uniform(720,1250)),R.uniform(.65,1));t+=R.uniform(.22,.42)
    return x
def whoosh(d):T=tt(d);c=curve(d,[(0,350),(.5,1500),(1,500)]);return sculpt(nz(d),lambda t,f:hump(f,np.interp(t,T,c),.55))*np.sin(np.pi*T/d)**2
def snort(d):   # burst of breath through loose nostrils: noise chopped by the flutter, 34 -> 20 times a second
    d=.75;t=tt(d);fl=np.cumsum(curve(d,[(0,36),(.5,28),(1,17)]))/sr;am=(.5+.5*np.cos(TAU*(fl-.12*np.sin(TAU*fl))))**2.2
    c=curve(d,[(0,1.25),(.3,1),(1,.72)]);b=sculpt(nz(d),lambda q,f:1.0*hump(f,430*np.interp(q,t,c),.38)+.75*hump(f,1150*np.interp(q,t,c),.32)+.42*hump(f,2500*np.interp(q,t,c),.35))
    e=shape(d,[(0,0),(.03,1),(.35,.75),(.75,.28),(1,0)]);return(b*(.22+am)+.05*glot(curve(d,[(0,120),(1,75)]))*am)*e
def neigh(d):   # whinny: pitch jumps up, then shakes and falls; rough edge, second high whistle voice, ends in a throaty nicker
    d=1.55;t=tt(d);u=t/d;f=np.exp(np.interp(u,[0,.05,.14,.26,.42,.62,.80,1],np.log([560,820,1240,1330,1130,820,560,360])))
    ph=TAU*np.cumsum(np.interp(u,[0,.25,.6,1],[9,11.5,12.5,10]))/sr;k=np.interp(u,[0,.16,.32,.75,1],[0,.02,.085,.12,.09]);j=lp(nz(d),45);j/=j.std()
    f=f*(1+k*np.sin(ph)+.012*j*np.interp(u,[0,.3,1],[.5,1,2.2]));v=glot(f)+.32*np.interp(u,[0,.35,1],[.1,.5,1.3])*glot(f/2)      # the falling part breaks into a lower rough voice
    v=np.tanh(1.8*v)+.26*nz(d);v=sculpt(v,lambda q,g:.50*hump(g,750,.45)+.9*hump(g,1500,.40)+1.0*hump(g,2800,.32)+.45*hump(g,4300,.28))
    v+=.05*np.sin(TAU*np.cumsum(f*2.63)/sr)*np.interp(u,[0,.12,.3,.6,1],[0,.7,1,.3,0])
    a=1-np.interp(u,[0,.2,.4,1],[0,.12,.5,.85])*(.5+.5*np.sin(ph+2.4));return lp(v,6500)*a*np.interp(u,[0,.03,.14,.35,.75,1],[0,.55,1,.95,.55,0])
def hoof(w=1,mud=False):   # w = weight of this leg
    x=np.zeros(int(.34*sr));v=R.uniform(.92,1.09);add(x,0,thud(92*v,.2,26),.62*w)
    q=tt(.09);add(x,.001,ring([(330*v,1),(560*v,.6),(905*v,.30)],.09,48),(.85,.28)[mud]*w)
    if not mud:
        add(x,0,bp(nz(.05),650,2600)*np.exp(-tt(.05)*85)*edge(tt(.05),.05),.55*w)
        for _ in range(5):add(x,R.uniform(.02,.12),bp(nz(.016),900,3600)*np.sin(np.pi*tt(.016)/.016)**2,R.uniform(.06,.20)*w)                # loose dirt
    else:add(x,.004,lp(nz(.12),900)*np.exp(-tt(.12)*34)*edge(tt(.12),.12),.75*w);add(x,R.uniform(.07,.10),suck(R.uniform(.12,.17),R.uniform(.62,.85)),R.uniform(.28,.45)*w)
    return x
def suck(d,k=1):T=tt(d);c=k*curve(d,[(0,380),(.6,800),(1,1700)]);s=sculpt(nz(d),lambda t,f:hump(f,np.interp(t,T,c),.28)+.3*hump(f,260,.4),512)*(.45+.55*np.sin(np.pi*32*T)**2);return s/np.abs(s).max()*shape(d,[(0,0),(.35,.7),(.85,1),(1,0)])
def hooves(d,cyc=None,ph=0,base=.5,mud=False):   # cycle under .8 s = gallop (4 quick beats, then the horse is in the air), slower = walk (4 even beats)
    cyc=float(cyc or base);x=np.zeros(int((d+.35)*sr));beats=((0,.80),(.17,.72),(.40,.88),(.57,1.05))if cyc<.8 else((0,1),(.25,.80),(.5,.95),(.75,.78))
    for k in np.arange(-(ph%1)*cyc,max(d,.01)-.001,cyc):
        for p,w in beats:
            t=k+p*cyc+R.uniform(-.004,.004)*(k+p>0)
            if -.005<t<max(d,.01):add(x,max(0,t),hoof(w*R.uniform(.9,1.05),mud))
    return x
def pack(d,cyc=None,ph=0):
    x=np.zeros(int((d+.35)*sr))
    for o,g,c in((0,1,1),(.13,.7,1.04),(.29,.62,.96),(.41,.5,1.02)):y=hooves(max(.05,d-o),(cyc or .5)*c,ph);add(x,o,y,g)
    return x
def ping():f=R.uniform(2300,4300);return ring([(f,1),(f*1.47,.55),(f*2.09,.3)],.16,R.uniform(26,42))
def coins(d):
    x=np.zeros(int((d+.25)*sr));n=max(4,int(d*17))
    for k in range(n):add(x,d*((k+R.uniform())/n)**1.25,ping(),R.uniform(.35,1)*(1-.5*k/n))
    return x
def bag(d):x=np.zeros(int(.6*sr));add(x,0,thud(120,.2,24),1);add(x,0,bp(nz(.09),300,1500)*np.exp(-tt(.09)*45)*edge(tt(.09),.09),.6);return add(x,.012,coins(.26),.55)
def stamp(d):x=np.zeros(int(.4*sr));add(x,0,thud(125,.25,20),1);add(x,0,ring([(310,1),(690,.6),(1240,.25)],.12,42),.75);add(x,0,bp(nz(.03),900,3500)*np.exp(-tt(.03)*150)*edge(tt(.03),.03),.7);return add(x,.15,bp(nz(.05),700,2600)*np.sin(np.pi*tt(.05)/.05)**2,.10)
def chalk(d):
    x=np.zeros(int((d+.1)*sr));t=0
    while t<d-.05:
        L=min(R.uniform(.10,.21),d-t);T=tt(L);c=R.uniform(2300,3000);add(x,t,ring([(c*.42,1),(c*.8,.5)],.03,110),.55)
        s=sculpt(nz(L),lambda q,f:hump(f,c,.30)+.45*hump(f,c*.45,.35),512)*(.35+.65*np.abs(np.sin(TAU*R.uniform(45,70)*T+wander(L,25))));add(x,t+.004,s/s.std()*shape(L,[(0,0),(.12,1),(.8,.8),(1,0)]),.16);t+=L+R.uniform(.05,.10)
    return x
VOW=((800,1250,2600),(620,1050,2500),(480,900,2450),(520,1750,2550))       # a, o, oh, ey
def person(d,f,v,breath):
    s=glot(f*(1+.02*wander(d,9)))*.8+breath*nz(d);a,b,c=v;k=R.uniform(.92,1.12);return sculpt(s,lambda t,g:hump(g,a*k,.24)+.6*hump(g,b*k,.18)+.28*hump(g,c*k,.18)+.05)
def cheer(d):   # 22 people, each with own pitch, vowel, entry and own shouts
    x=np.zeros(int((d+.3)*sr))
    for k in range(22):
        o=R.uniform(0,.22);t=o
        while t<d-.25:
            L=min(R.uniform(.45,1.15),d-t);p=R.choice([R.uniform(150,230),R.uniform(250,400)]);f=curve(L,[(0,p*.85),(.3,p*R.uniform(1.1,1.3)),(1,p*R.uniform(.8,1))])
            add(x,t,person(L,f,VOW[R.integers(4)],.25)*shape(L,[(0,0),(.15,1),(.7,.8),(1,0)]),R.uniform(.4,1));t+=L*R.uniform(.8,1.25)
    return x*np.interp(np.arange(len(x))/sr,[0,.18,d*.55,d,d+.3],[.45,1,.9,.25,0])
def gasp(d):   # quick breath in, then a small surprised "oh"
    x=np.zeros(int(.95*sr))
    for k in range(11):
        o=R.uniform(0,.05);L=R.uniform(.24,.32);T=tt(L);c=curve(L,[(0,.75),(1,1.2)]);r=R.uniform(.88,1.15)
        add(x,o,sculpt(nz(L),lambda q,f:hump(f,950*r*np.interp(q,T,c),.35)+.7*hump(f,2100*r*np.interp(q,T,c),.28))*shape(L,[(0,0),(.7,1),(1,0)]),.55)
        if k%2==0:p=R.choice([R.uniform(140,200),R.uniform(230,330)]);L=R.uniform(.28,.42);add(x,.32+o,person(L,curve(L,[(0,p*1.2),(.3,p*1.25),(1,p*.85)]),VOW[2],.2)*shape(L,[(0,0),(.15,1),(.5,.7),(1,0)]),.45)
    return x
def thunder(d):   # sound of a long bolt arrives in pieces: sharp near pieces first, darker and longer far ones later
    x=np.zeros(int((d+.3)*sr));n=int(26+14*d)
    for k in range(n):
        u=(k/n)**1.7;L=.10+.75*u+R.uniform(0,.15);fc=3200*(1-u)**3+190;T=tt(L);s=lp(nz(L),fc,2);s/=s.std();add(x,.02+u*max(.1,d-L-.05)+R.uniform(0,.05),s*np.minimum(1,T/(.003+.10*u))*np.exp(-T*4/L)*np.minimum(1,(L-T)/.03),R.uniform(.35,1)*(1-u)**.8+.16*R.uniform(.4,1))
    r=lp(nz(d+.3),130);r=r/r.std()*np.clip(1+.6*wander(d+.3,5),.1,3);x+=.5*r[:len(x)]*np.interp(np.arange(len(x))/sr,[0,.12,d*.4,d+.3],[0,1,.6,0]);return hp(x,38)*np.interp(np.arange(len(x))/sr,[0,d*.75,d+.3],[1,.6,0])
def rain(d):   # mostly single drops on ground and cloth, only a thin wash between them
    x=np.zeros(int((d+.1)*sr))
    for k in range(int(d*300)):
        L=R.choice([.008,.012,.02]);T=tt(L);f=np.exp(R.uniform(np.log(700),np.log(4200)));add(x,R.uniform(0,d),(nz(L)*.5+np.sin(TAU*f*T)*1.1)*np.exp(-T*5/L)*np.minimum(1,T/.0006),R.uniform(.08,.45)*R.uniform(.4,1))
    x=lp(x,5200);x=x/x.std()+.42*(lambda b:b/b.std())(bp(nz(d+.1),600,3800))[:len(x)]*(1+.12*wander(d+.1,2))[:len(x)]
    a=min(.5,d*.2);return x*np.interp(np.arange(len(x))/sr,[0,a,max(a,d-min(.8,d*.25)),d],[0,1,1,0])
def plop(d):   # one fat drop falls off the nose into a puddle
    x=np.zeros(int(.42*sr));L=.20;t=tt(L);add(x,0,np.sin(TAU*np.cumsum(330+700*(t/L)**1.6)/sr)*np.exp(-t*13)*np.minimum(1,t/.003)*np.minimum(1,(L-t)/.03),1);add(x,0,bp(nz(.02),900,3500)*np.exp(-tt(.02)*220)*edge(tt(.02),.02),.35);return add(x,.17,drip1(1150),.25)
def gate(d):   # iron gate springs open, starting bell trills
    x=np.zeros(int((d+.7)*sr));add(x,0,thud(95,.3,16),.9);add(x,0,ring([(287,1),(431,.8),(702,.7),(1130,.5),(1893,.35),(2710,.2)],.6,11),.9);add(x,0,hp(nz(.03),1500)*np.exp(-tt(.03)*140)*edge(tt(.03),.03),.7)
    add(x,.10,ring([(251,1),(540,.6),(960,.4)],.3,17),.5)
    for k,t in enumerate(np.arange(.10,max(d,.15),1/14)):add(x,t,ring([(1480,1),(2230,.5),(3390,.35),(4460,.15)],.5,9),.34*(1-.35*t/max(d,.2)))
    return x
def ribbon(d):x=np.zeros(int(.55*sr));add(x,0,bp(nz(.05),500,2600)*np.exp(-tt(.05)*75)*edge(tt(.05),.05),1);T=tt(.4);s=sculpt(nz(.4),lambda t,f:hump(f,1500-1500*t,.45))*(.35+.65*np.abs(np.sin(TAU*np.cumsum(np.interp(T,[0,.4],[13,7]))/sr)))*shape(.4,[(0,0),(.1,1),(1,0)]);return add(x,.03,s/np.abs(s).max(),.45)
def cloth(L,c=700):s=sculpt(nz(L),lambda t,f:hump(f,c,.55)+.4*hump(f,c*2.6,.35))*np.clip(1+.6*wander(L,40),.1,2.5)*shape(L,[(0,0),(.18,1),(.5,.5),(1,0)]);return s/np.abs(s).max()
def grab(d):
    x=np.zeros(int(.75*sr))
    for t,g in((0,1),(.15,.85)):add(x,t,thud(115,.18,24),g);add(x,t,bp(nz(.05),400,1800)*np.exp(-tt(.05)*70)*edge(tt(.05),.05),.8*g);add(x,t+.01,cloth(.22),.6*g)
    for t in(.05,.10,.19,.25):add(x,t,ring([(1720*R.uniform(.9,1.1),1),(2950,.4)],.09,45),.13)                                   # buckles
    return x
def squelch(d):x=np.zeros(int(.42*sr));add(x,0,thud(95,.18,26),.8);add(x,0,lp(nz(.14),1100)*np.exp(-tt(.14)*28)*edge(tt(.14),.14),.8);return add(x,.09,suck(.24),.8)
def rhit(root):   # one step of the surprise: drum, plucked strings and short muted brass together, bright enough for a phone
    def f(d):
        x=np.zeros(int(1.0*sr));add(x,0,thud(74*2**((root-50)/12),.7,6),.55)
        for i in(0,4 if root==57 else 3,7,12):add(x,.0,brass(root+i,.26,1.1),.42);add(x,0,pizz(root+12+i,.6),.55)
        return x
    return f
def flag(d):
    x=np.zeros(int((d+.2)*sr));t=0
    while t<d-.03:
        L=R.uniform(.09,.15);c=R.uniform(420,760);s=sculpt(nz(L),lambda q,f:hump(f,c,.5)+.35*hump(f,c*3,.4),512)*shape(L,[(0,0),(.12,1),(.4,.4),(1,0)]);add(x,t,s/np.abs(s).max(),R.uniform(.5,1));t+=R.uniform(.12,.21)
    return x*np.interp(np.arange(len(x))/sr,[0,d*.7,d+.2],[1,.9,.3])
def whistle(d):   # referee's pea whistle: two close tones, the pea chops them 26 times a second
    d=max(.2,d);t=tt(d);p=np.sin(TAU*26*t);f=curve(d,[(0,2150),(.08,2520),(.9,2500),(1,2250)])*(1+.022*p);s=np.sin(TAU*np.cumsum(f)/sr)+.6*np.sin(TAU*np.cumsum(f*1.065)/sr)+.10*bp(nz(d),1800,4200);return s*(.62+.38*p)*shape(d,[(0,0),(.05,1),(.9,.9),(1,0)])
def sadt(d):   # two muted notes, the second sags; in the key of the music
    x=np.zeros(int(1.45*sr))
    for t,L,P in((0,.40,[(0,57),(.2,57.0),(1,56.9)]),(.44,.95,[(0,55.6),(.12,55),(.45,54.9),(1,53.1)])):
        q=tt(L);m=curve(L,P)+.18*np.sin(TAU*5.6*q)*np.clip(q/.3,0,1);w=.5-.5*np.cos(TAU*np.minimum(1,q/L*1.0));s=glot(hz(m))+.1*glot(hz(m)*1.003)
        s=sculpt(s,lambda t,f:hump(f,np.interp(t,q,420+650*w),.42)+.25*hump(f,300,.4)+.12*hump(f,2100,.3));add(x,t,s*shape(L,[(0,0),(.09,1),(.6,.85),(1,0)]))
    return lp(x,3200)
def shine(d):
    x=np.zeros(int(1.5*sr))
    for k,m in enumerate((89,93,96,101,105)):add(x,k*.055,ring([(hz(m),1),(hz(m)*2.01,.3)],1.1,4.5),.5+.1*k)
    for k in range(16):add(x,.15+k*.05,grain(hz(R.choice([101,105,108])),.07),.10*(1-k/16))
    return x
def endhit(d):   # drum + low F: may land on the music's own last chord
    x=np.zeros(int(2.0*sr));add(x,0,thud(87.3/2,1.8,3.2),1);add(x,0,thud(87.3,.9,6),.7)
    for m in(53,60,65,69):add(x,0,piano(m,1.9),.30)
    return x*shape(2.0,[(0,1),(.6,.8),(1,0)])
def spop(d):t=tt(.12);return np.sin(TAU*np.cumsum(np.linspace(320,760,len(t)))/sr)*np.sin(np.pi*t/.12)**.7
def sclick(d):x=np.zeros(int(.10*sr));add(x,0,ring([(900,1),(2070,.5),(3510,.25)],.06,45),1);return add(x,.015,ring([(1500,1),(3450,.5)],.05,45),.55)
def sbell(d):
    x=np.zeros(int(1.1*sr))
    for q in(0,.14,.28):add(x,q,ring([(2093,1),(3139,.6),(4207,.5)],.7,6))
    return x
FX={'brush':(.92,-6.5,.1,brush),'drip':(.1,-4.5,.15,drip),'whoosh_soft':(.38,-13,0,whoosh),'horse_snort':(None,-6,.1,snort),'horse_neigh':(None,-3.5,-.1,neigh),
'hooves_walk':(2.24,-6,0,lambda d,c=None,p=0:hooves(d,c,p,1.12)),'hooves_gallop':(2.0,-5,0,lambda d,c=None,p=0:hooves(d,c,p,.5)),'hooves_pack':(2.0,-4,0,pack),'hooves_mud':(2.24,-6,0,lambda d,c=None,p=0:hooves(d,c,p,1.12,True)),
'coins':(.6,-10,.15,coins),'money_bag':(None,-6,.1,bag),'stamp':(None,-4,0,stamp),'chalk':(.9,-13,-.15,chalk),'crowd_cheer':(2.4,-9,0,cheer),'crowd_gasp':(None,-8,0,gasp),
'thunder':(3.0,-3,-.1,thunder),'rain':(6.0,-16,0,rain),'drop_nose':(None,-5,0,plop),'gate_open':(.9,-5,0,gate),'ribbon':(None,-8,0,ribbon),'guards_grab':(None,-5,.1,grab),'squelch':(None,-7,0,squelch),
'reveal_hit':(None,-3,-.12,rhit(50)),'reveal_hit2':(None,-2.5,.12,rhit(52)),'reveal_hit3':(None,-1.5,0,rhit(57)),'flag_flap':(1.2,-12,.2,flag),'whistle':(.45,-11,-.15,whistle),
'sad_trombone_short':(None,-10,.1,sadt),'cup_shine':(None,-12,.1,shine),'end_hit':(None,-5,0,endhit),'sub_pop':(None,-8,0,spop),'sub_click':(None,-6,0,sclick),'sub_bell':(None,-9,.15,sbell)}
LONG='brush drip whoosh_soft hooves_walk hooves_gallop hooves_pack hooves_mud coins chalk crowd_cheer thunder rain gate_open flag_flap whistle'.split()

# ---------- music: D minor / F major, 120 beats a minute everywhere (one gallop cycle = one beat). Every mood starts on its section with a downbeat;
# its beats are stretched a hair so a whole number of them fills the section; its last beat leads the bass into the next mood
def rel(t,d,a=.004,r=.05):return np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
def bass(m,d=.7,g=1):   # plucked upright bass: finger, string, wooden body
    t=tt(d);f=hz(m)*(1+.012*np.exp(-t*30));p=TAU*np.cumsum(f)/sr;s=sum(np.sin(n*p)*np.sin(n*.19*np.pi)/n**.75*np.exp(-t*(2.6+1.5*n))for n in range(1,11));return(s+.30*bp(nz(d),250,1300)*np.exp(-t*90))*rel(t,d,.003,.08)*g
def pizz(m,d=.55):t=tt(d);f=hz(m);n=np.arange(1,min(10,int(9000/f))+1);return(sum(np.sin(TAU*f*k*t)*np.sin(k*.27*np.pi)/k**.9*np.exp(-t*(7.5+3.2*k))for k in n)+.12*bp(nz(d),500,2500)*np.exp(-t*110))*rel(t,d,.0025)
def piano(m,d=1.6):
    t=tt(d);f=hz(m);q=2.0+max(0,m-60)*.05;return(sum(np.sin(TAU*f*k*np.sqrt(1+.0004*k*k)*t+k)*k**-1.35*np.exp(-t*(q*(.6+.45*k)))for k in range(1,9)if f*k<9000)+.05*lp(nz(d),1500)*np.exp(-t*70))*rel(t,d,.004,.15)
def strings(m,d,a=.18,r=.25,br=2200,trem=0):
    t=tt(d);x=0
    for c,p in((1,0),(1.004,2),(.9962,4)):x=x+glot(hz(m)*c*(1+.0035*np.sin(TAU*5.3*t+p)*np.clip(t/.5,0,1)))
    x=lp(hp(x,120),br,2)/3
    if trem:x=x*(.55+.45*np.abs(np.sin(np.pi*trem*t)))
    return x*np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
def brass(m,d,br=1.):   # brightness opens with the attack, like a real horn
    t=tt(d);f=hz(m)*(1-.02*np.exp(-t*45));p=TAU*np.cumsum(f)/sr;o=np.interp(t,[0,.03,.09,d],[.15,1,.72,.45])*br
    return sum((np.sin(k*p)+.6*np.sin(k*1.003*p+k))*np.exp(-(k-1)*.42/np.maximum(o,.1))for k in range(1,13)if hz(m)*k<8000)*rel(t,d,.012,min(.09,d*.4))*.6
def clar(m,d):t=tt(d);p=TAU*np.cumsum(hz(m)*(1+.004*np.sin(TAU*5*t)*np.clip((t-.15)/.3,0,1)))/sr;return(np.sin(p)+.42*np.sin(3*p)+.20*np.sin(5*p)+.07*np.sin(2*p)+.07*np.sin(7*p)+.02*nz(d))*rel(t,d,.018,min(.06,d*.35))
def timp(m,d=.9):return thud(hz(m),d,5)+.35*ring([(hz(m)*1.5,1),(hz(m)*1.99,.6)],d,8)
def tap(g=1):d=.07;return bp(nz(d),1800,5200)*np.exp(-tt(d)*55)*np.minimum(1,tt(d)/.004)*rel(tt(d),d)*g          # a brush touches the drum
def snare(g=1):d=.13;t=tt(d);return(.55*bp(nz(d),1100,5200)*np.exp(-t*34)+np.sin(TAU*185*t)*np.exp(-t*30)*.8)*rel(t,d,.0015)*g
LV=dict(sly=0,cheeky=.5,tense=-1.5,race=2,wash=0,reveal=-1,warm=0,win=2.5,sub=-1,stop=-6)              # dB between moods
ROOT=dict(sly=38,cheeky=41,tense=38,race=38,wash=38,reveal=38,warm=41,win=41,sub=38,stop=38);LAST={}
def mood(k,T,nx,last,at=None):   # one section -> stereo sound (a little longer than T so notes ring out)
    T0=T;T=at or T;nb=max(1,round(T/.5));h=T/nb;N=int((T0+.6)*sr);M=np.zeros((N,2))
    def put(b,s,g,pan=0):
        i=int(b*h*sr)
        if 0<=i<N:s=s[:N-i];a=(pan+1)*np.pi/4;M[i:i+len(s),0]+=s*g*np.cos(a);M[i:i+len(s),1]+=s*g*np.sin(a)
    hit=nb if at else nb-max(2,min(4,round(1.7/h)))if(last or k=='win')and nb>=4 else None;stop=hit if hit is not None else nb;lead=nx and nb>=4 and k not in('sub','stop')and nx!='stop'and hit is None;sw=.64
    # chord table: bass note, then chord notes
    m7=dict(Dm=[38,57,62,65],Gm=[43,58,62,67],A=[33,57,61,64],Bb=[34,58,62,65],C=[36,55,60,64],F=[41,57,60,65],Am=[45,57,60,64],Em=[40,58,61,67],Gm7=[43,58,62,65])
    prog=dict(sly=['Dm','Dm','Gm','A'],cheeky=['F','Dm','Gm7','C'],tense=['Dm','Em','Dm','A'],race=['Dm','Bb','C','A'],reveal=['Dm','Dm','Em','A'],warm=['F','Am','Bb','C'],win=['F','Bb','F','C'],wash=['Dm']*4,sub=['Dm'],stop=['Dm'])[k]
    # melodies, all written for this film: (beat inside two or four bars, note, length in beats)
    tune=dict(sly=[(1,62,.4),(1+sw,65,.4),(2,69,.7),(3+sw,67,.4),(5,65,.4),(5+sw,62,.4),(6,64,.9),(9,67,.4),(9+sw,70,.4),(10,74,.7),(11+sw,70,.4),(13,69,.4),(13+sw,67,.4),(14,61,.9)],
      cheeky=[(0,72,.4),(sw,69,.3),(1,72,.4),(2,77,.8),(3+sw,76,.3),(4,74,.4),(5,69,.4),(5+sw,72,.3),(6,69,.8),(8,70,.4),(8+sw,67,.3),(9,70,.4),(10,74,.8),(11+sw,72,.3),(12,70,.4),(12+sw,69,.3),(13,67,.4),(14,72,.8)],
      race=[(0,69,1.4),(1.5,74,.4),(2,77,1.4),(3.5,76,.4),(4,74,1.4),(5.5,70,.4),(6,74,1.8),(8,72,1.4),(9.5,76,.4),(10,79,1.4),(11.5,76,.4),(12,73,1.4),(13.5,76,.4),(14,81,1.6)],
      warm=[(0,72,1.9),(2,69,.9),(3,70,.9),(4,72,1.4),(5.5,76,.4),(6,72,1.8),(8,74,1.9),(10,70,.9),(11,72,.9),(12,67,2.8)],wash=[],tense=[],reveal=[],win=[],sub=[],stop=[])[k]
    for b in range(-(-nb//4)):
        o=4*b;c=m7[prog[b%len(prog)]];r=c[0];cu=c[1:]
        P=lambda x,s,g,pan=0,o=o:put(o+x,s,g,pan)if o+x<(stop-(1 if lead and o+x>=nb-1 else 0))+1e-6 and o+x<stop-1e-6 else None
        if k=='sly':
            for x,n,g in((0,0,1),(2,7,.8),(3,0 if b%2 else 10,.6),(3+sw,-2,.45))if r<45 else((0,0,1),(2,-5,.8),(3,-2,.6)):P(x,bass(r+n,.62),.85*g)
            for x in(1,3):[P(x,pizz(m,.35),.17,(-.35,0,.35)[i])for i,m in enumerate(cu)];P(x,tap(),.10,.25)
            P(1+sw,tap(),.05,.25);P(3+sw,tap(),.05,.25)
        elif k=='cheeky':
            P(0,bass(r,.5),.85);P(2,bass(r+7 if r<41 else r-5,.5),.75);P(3+sw,bass(r+(3 if prog[b%len(prog)]in('Dm','Gm7')else 4),.3),.4)
            for x in(1,1+sw,3):[P(x,pizz(m+(12 if m<62 else 0),.3),(.20 if x!=1+sw else .11),(-.35,0,.35)[i])for i,m in enumerate(cu)]
            for x in(1,3):P(x,tap(),.11,.25)
            for x in(sw,2+sw):P(x,tap(),.05,.25)
        elif k=='tense':
            u=min(1,(o+2)/max(4,nb));g=.75+.35*u
            for x in np.arange(0,4,.5):P(x,bass(26+12 if x%1==0 else 50,.32),(.62 if x%2==0 else .36)*g)
            P(0,timp(38),.42*g);P(2.5,timp(38,.6),.20*g);L=min(4,stop-o)*h+.15
            for i,m in enumerate(cu):P(0,strings(m,L,.5,.3,1500,8),.17*g,(-.45,0,.45)[i])
            P(3,pizz(cu[2]+12+(1 if b%2==0 else 0),.4),.20*g,.4);P(3.5,pizz(cu[2]+12,.4),.15*g,-.4)
        elif k=='race':
            for x in range(4):
                for y,g in((0,1),(.5,.55),(.75,.7)):P(x+y,bass(r+(12 if y else 0)+(12 if r<36 and not y else 0),.24),.62*g);P(x+y,strings(cu[0]-(12 if y==0 else 0),.10,.012,.05,2600),.24*g,-.3);P(x+y,strings(cu[1],.10,.012,.05,2600),.20*g,.3)
                P(x,snare(),.15 if x%2 else .05,.1);P(x+.5,snare(),.045,.1);P(x+.75,snare(),.065,.1)
            P(0,timp(r+12 if r<36 else r,.6),.38)
            for x in(1.5,3)if b%2==0 else(1.5,3,3.5):[P(x,brass(m,.16),.125,(-.3,.1,.4)[i])for i,m in enumerate(cu)]
        elif k=='wash':   # everything slides down: one step of the bass per beat, small tumbling runs above
            for x in range(4):
                n=50-(o+x)%8*1-(1 if(o+x)%8>5 else 0);P(x,bass(n-(12 if n>45 else 0),.5),.85 if x%2==0 else .6);s=77-(o+x)%8*2+(1 if(o+x)%8 in(2,5)else 0)
                for y,q in((0,0),(1/3,-3),(2/3,-7)):P(x+y,pizz(s+q-(1 if(s+q)%12 in(1,3,6,8)else 0),.35),(.34,.26,.20)[int(y*3+.1)],.5-.14*((o+x)%8))
            n=(o//4)%2
            for x,m,L in((.0,(74,69)[n],.42),(.5,(72,67)[n],.42),(1,(70,65)[n],.42),(1.5,(69,64)[n],1.6)):P(x,clar(m-12,L*h*1.0),.19,-.2)
        elif k=='reveal':
            for x,n,g in((0,0,1),(sw,3,.6),(1,5,.7)):P(x,bass(r+n,.42),.9*g)
            if b%2:P(3,bass(r+7 if r<41 else r-5,.4),.55);P(3+sw,bass(r+1,.3),.45)
            P(2,pizz(cu[2],.4),.22,.3);P(2,pizz(cu[0],.4),.20,-.3);P(2+sw,tap(),.08,.2)
        elif k=='warm':
            L=min(4,stop-o)*h+.25;P(0,bass(r,1.4),.6);P(2,bass(r+(7 if r<41 else -5),1.0),.35)
            for i,m in enumerate(cu):P(0,strings(m,L,.28,.35,1700),.20,(-.45,.05,.45)[i])
            for x,i in((0,0),(.5,1),(1,2),(1.5,1),(2,3),(2.5,1),(3,2),(3.5,1)):P(x,piano((cu+[cu[0]+12])[i],1.2),.17,(-.25,.25)[int(x*2)%2])
        elif k=='stop':   # the music freezes: one short low thump, then only a thin trembling note
            if b==0:put(0,timp(38,.8),.7);put(.12,strings(74,T-.1,.3,.4,1500,9),.30);put(.12,strings(69,T-.1,.3,.4,1500,9),.22)
        elif k=='sub':P(0,bass(38,.6),.5);P(2,pizz(69,.5),.15)
        elif k=='win'and hit>=8 and o<hit-4:   # room before the fanfare: a small march
            for x in range(4):
                if o+x<hit-4:P(x,bass(r if x%2==0 else r-5,.4),.8);[P(x+.5,pizz(m,.3),.18,(-.3,0,.3)[i])for i,m in enumerate(cu)];P(x+.5,snare(),.07,.1);P(x,brass(cu[2]+(0 if x<2 else 2),.22),.10)
    if tune:
        P2=16
        for o in range(0,nb,P2):
            for x,m,L in tune:
                x+=o;L=min(L,stop-x)
                if x<stop-(1 if lead else 0)-.01 and L>.1:
                    if k=='sly':put(x,pizz(m,.5),.34,.15);put(x,clar(m-12,L*h*.8),.10,-.15)
                    elif k=='cheeky':put(x,clar(m,L*h*.8),.21,.15);put(x,pizz(m,.4),.16,-.1)
                    elif k=='race':put(x,brass(m-12,L*h*.95,.8),.16,-.15);put(x,strings(m,L*h*.95,.03,.06,3000),.17,.2)
                    elif k=='warm':put(x,strings(m,L*h+.12,.09,.14,2600),.26,.1);put(x,piano(m,1.5),.30,0)
    if lead:   # last beat: two plucked steps into the next bass note, drum brush under them
        z=ROOT[nx];put(nb-1,bass(z-5,.26),.6);put(nb-.5,bass(z-1,.26),.6);put(nb-.5,tap(),.09,.2)
    if hit is not None:
        if k=='win':
            if hit>=8:[put(0,brass(m,.45,1.1),.15,(-.3,0,.3)[i])for i,m in enumerate((65,69,72))];put(0,timp(41),.5)   # own short fanfare, counted back from the last hit; what does not fit is left out
            F=[(-4,65,.45),(-3.5,69,.45),(-3,72,.95),(-2,70,.45),(-1.5,72,.45),(-1,74,.45),(-.5,76,.42)]
            for x,m,L in F:
                if hit+x>-.01:put(hit+x,brass(m,L*h*.95,1.1),.24,-.1);put(hit+x,brass(m-(5 if m in(65,70)else 4 if m in(69,)else 3 if m in(72,)else 4),L*h*.95),.15,.25);put(hit+x,strings(m+12,L*h*.95,.02,.06,3000),.09,.3);put(hit+x,snare(),.07,.1)
            for x,m in((-4,41),(-3,41),(-2,46),(-1,36)):
                if hit+x>-.01:put(hit+x,bass(m,.45),.8);put(hit+x,timp(m,.5),.3)
            ch=(53,60,65,69,72,77)
        else:ch=(53,57,60,65,69)if k in('warm','cheeky')else(50,57,62,65,69)
        L=min(1.5,max(.5,T0-hit*h-.1))
        for i,m in enumerate(ch):
            p=-.4+.8*i/(len(ch)-1);put(hit,piano(m,L),.24,p)
            if k in('win','race'):put(hit,brass(m,.30),.15,p)
            put(hit,strings(m,min(L,.9),.02,.6,2600),.10,-p)
        put(hit,timp(ch[0]-12,min(L,1.2)),.75);put(hit,bass(ch[0]-12,min(L,1.0)),.8);LAST['t']=hit*h
    return M
def music(sec,D,n,end=None):
    global R
    M=np.zeros((n,2));S=sorted((float(t),re.sub(r'\d+$','',k))for k,t in sec.items());LAST.clear();out=None
    for q,(a,k)in enumerate(S):
        e=min(D,S[q+1][0]if q+1<len(S)else D)
        if e-a<.3:continue
        R=np.random.default_rng(100+q);LAST.pop('t',None);x=mood(k,e-a,S[q+1][1]if q+1<len(S)else None,q+1==len(S),end-a if end and q+1==len(S)else None)
        if't'in LAST:out=a+LAST['t']
        m=int((e-a)*sr);w=hp(x[:m].mean(1),110);x=x*10**(LV[k]/20)/np.sqrt((w**2).mean()+1e-12);f=np.interp(np.arange(len(x))/sr,[0,.002,e-a,e-a+.28],[0,1,1,0])   # notes of the old mood end in .28 s
        i=int(a*sr);x=(x*f[:,None])[:n-i];M[i:i+len(x)]+=x
    LAST['t']=out;R=np.random.default_rng(7)
    N=int(1.1*sr);ir=R.normal(size=(N,2))*np.exp(-np.arange(N)/sr*6.5)[:,None];ir=np.stack([lp(hp(ir[:,c],250),4000)for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
    return M+.22*np.stack([fftconvolve(M[:,c],ir[:,c])[:n]for c in(0,1)],1)       # a small room around the music only
def ducks(J,n):   # gain curve of the music in the subscribe pause
    g=np.zeros(n);S=sorted((float(t),re.sub(r'\d+$','',k))for k,t in J['sections'].items());Z=[(a,(S[i+1][0]if i+1<len(S)else n/sr)-a,1)for i,(a,k)in enumerate(S)if k=='sub'];Z+=[(c[0],float(c[3])if len(c)>3 else 3.,c[2])for c in J['cues']if c[1]=='duck']
    t=np.arange(n)/sr
    for a,L,z in Z:g=np.maximum(g,z*np.interp(t,[a-.12,a+.10,a+L-.05,a+L+.12],[0,1,1,0]))
    return 10**(-DUCK*g/20),g>.02

# ---------- voice: exactly voice_clean.py (dry; mud down, presence up, s/sh softened, level evened)
def clean(x):
    def pk(x,f,g,q):A=10**(g/40);w=TAU*f/sr;a=np.sin(w)/2/q;c=np.cos(w);return lfilter(np.array([1+a*A,-2*c,1-a*A])/(1+a/A),np.array([1+a/A,-2*c,1-a/A])/(1+a/A),x)
    def hs(x,f,g):A=10**(g/40);w=TAU*f/sr;c=np.cos(w);a=np.sin(w)/2*2**.5;s=2*A**.5*a;b=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)];d=[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s];return lfilter(np.array(b)/d[0],np.array(d)/d[0],x)
    def env(y,ms):return np.sqrt(uniform_filter1d(y*y,int(sr*ms/1000))+1e-12)
    x=sosfiltfilt(butter(2,72,'high',fs=sr,output='sos'),x);e=env(x,40);g=np.clip((20*np.log10(e)+50)/14,0,1);g=uniform_filter1d(maximum_filter1d(g,int(.09*sr)),int(.05*sr));x=x*(.30+.70*g)
    x=pk(x,280,-2.6,1.0);x=pk(x,520,-1.6,1.2);x=pk(x,3300,5.0,.75);x=pk(x,1700,1.6,1.0)
    b=sosfiltfilt(butter(3,[4900,9300],'band',fs=sr,output='sos'),x);r=20*np.log10(env(b,7)/(env(x,60)+1e-6)+1e-6);red=np.clip((r+15)*.75,0,9);red=uniform_filter1d(maximum_filter1d(red,int(.006*sr)),int(.008*sr));x=x-b*(1-10**(-red/20));x=hs(x,10500,4.0)
    for ms,th,ra in((12,-19,2.2),(180,-22,1.6)):l=20*np.log10(env(x/np.abs(x).max(),ms));gr=np.maximum(0,l-th)*(1-1/ra);x=x*10**(-uniform_filter1d(gr,int(.012*sr))/20)
    return x/np.abs(x).max()*.92
def readwav(p):
    r,x=wavfile.read(p);x=x/float(np.iinfo(x.dtype).max+1)if x.dtype.kind=='i'else x.astype(float)
    if x.ndim>1:x=x.mean(1)
    if r!=sr:g=np.gcd(r,sr);x=resample_poly(x,sr//g,r//g)
    return x
# ---------- loudness (BS.1770) and true-peak limiter
def lufs(x):
    y=np.stack([lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x[:,c]))for c in(0,1)],1)
    w=int(.4*sr);h=w//4;c=np.r_[0,np.cumsum((y**2).sum(1))];k=np.arange(0,len(y)-w+1,h);p=(c[k+w]-c[k])/w+1e-15;L=-.691+10*np.log10(p);p=p[L>-70];L=L[L>-70];p=p[L>-.691+10*np.log10(p.mean())-10];return -.691+10*np.log10(p.mean())
def tpeak(x):return np.abs(resample_poly(x,4,1,axis=0)).max()
def limit(x,c):
    p=np.abs(resample_poly(x,4,1,axis=0)).max(1).reshape(-1,4).max(1);g=np.minimum(1,c/np.maximum(p,1e-9));w=int(.004*sr)|1;g=minimum_filter1d(g,2*w+1);r=np.log(g)
    s=int(.08*sr);slow=uniform_filter1d(minimum_filter1d(r,s),s);g=np.exp(uniform_filter1d(np.minimum(r,slow),w));return x*g[:,None],-20*np.log10(g.min())
def cue(c):   # one effect of the cue file -> start sample, stereo sound. Own random numbers for each cue: same cue file, same sound
    global R
    R=np.random.default_rng(zlib.crc32(('%.3f %s'%(c[0],c[1])).encode()))
    d0,lv,pan,fn=FX[c[1]];a=[float(c[3])if len(c)>3 and c[3]and d0 else d0]
    if c[1].startswith('hooves')or c[1]=='brush':a+=[float(x)for x in c[4:6]]
    s=fn(*a);m=int(.012*sr);s=s-lp(s,18,1);s[:24]*=np.linspace(0,1,24);s[-m:]*=np.linspace(1,0,m)
    s=s/np.sqrt(uniform_filter1d(s*s,int(.05*sr),mode='constant').max())*VREF*10**(lv/20)*c[2];p=(pan+1)*np.pi/4;return int(round(c[0]*sr)),s[:,None]*np.array([np.cos(p),np.sin(p)])
def main():
    A=sys.argv[1:]
    if A[:1]==['list']:print('effects:',*[k+('*'if k in LONG else'')for k in FX],'duck*');print('moods:',*LV);return
    cp,vp,op=(A+['cues.json','voice48.wav','master.wav'][len(A):])[:3];J=json.load(open(cp));D=float(J['dur']);n=int(round(D*sr))
    bad=sorted({c[1]for c in J['cues']if c[1]not in FX and c[1]!='duck'}|{k for k in J['sections']if re.sub(r'\d+$','',k)not in LV})
    if bad:sys.exit('unknown names: %s\neffects: %s\nmoods: %s'%(bad,' '.join(FX),' '.join(LV)))
    late=[c for c in J['cues']if not 0<=c[0]<D]
    if late:sys.exit('cues outside the film: %s'%late)
    F=np.zeros((n,2))
    for c in J['cues']:
        if c[1]=='duck':continue
        i,s=cue(c);s=s[:n-i];F[i:i+len(s)]+=s
    has=os.path.exists(vp);V=np.zeros(n);act=np.zeros(n,bool)
    if has:
        v=readwav(vp)
        if len(v)>n+sr//5 and np.abs(v[n:]).max()>.02:print('WARNING: the voice runs %.2f s past the end of the film and is cut there'%((len(v)-n)/sr))
        v=clean(v)if J.get('voice_clean',False)else v;V=np.r_[v,np.zeros(n)][:n];V[-576:]*=np.linspace(1,0,576);act=uniform_filter1d(np.abs(V),sr//10)>.02;V*=VREF/np.sqrt((V[act]**2).mean())
    rm=lambda x:np.sqrt((x**2).mean()+1e-15);M=music(J['sections'],D,n,J.get('last_hit'));dg,dk=ducks(J,n);ref=act&~dk if has and(act&~dk).any()else~dk if(~dk).any()else np.ones(n,bool)
    M*=VREF*10**(-MUSIC_UNDER/20)/rm(M[ref]);M*=dg[:,None]
    k=uniform_filter1d(maximum_filter1d(act.astype(float),int(.25*sr)),int(.12*sr));F*=10**(-FX_DIP*k/20)[:,None];VV=np.stack([V,V],1);f=np.ones(n);m=int(.35*sr);f[-m:]=np.linspace(1,0,m)**1.3;f[:96]=np.linspace(0,1,96);M*=f[:,None];F*=f[:,None];mix=VV+M+F
    c=10**((PEAK-.1)/20);G=1.
    for _ in range(8):o,gr=limit(mix*G,c);e=LUFS-lufs(o);G*=10**(e/20)
    o,gr=limit(mix*G,c)
    q=np.clip(np.round(o*32767+R.uniform(-.5,.5,o.shape)+R.uniform(-.5,.5,o.shape)),-32768,32767).astype(np.int16);wavfile.write(op,sr,q);od=os.path.join(os.path.dirname(os.path.abspath(op)),'out');os.makedirs(od,exist_ok=True)
    for nm,x in(('music',M),('fx',F),('voice',VV)):wavfile.write(os.path.join(od,nm+'.wav'),sr,(x*G).astype(np.float32))
    db=lambda x:20*np.log10(rm(x));y=q/32768.
    print('%s %.2f s, %s, %.2f LUFS, true peak %.2f dB, limiter at most %.1f dB'%(op,n/sr,'with voice'if has else'NO VOICE',lufs(y),20*np.log10(tpeak(y)),gr))
    if has:print('while speaking (subscribe pause left out): music %.1f dB, effects %.1f dB against the voice'%(db(M[ref])-db(VV[ref]),db(F[ref])-db(VV[ref])))
    if dk.any():print('music in the subscribe pause: %.1f dB against the voice'%(db(M[dg<10**(-(DUCK-.5)/20)])-20*np.log10(VREF)))
    if LAST.get('t')is not None:print('last hit of the music at %.2f s'%LAST['t'])
if __name__=='__main__':main()
