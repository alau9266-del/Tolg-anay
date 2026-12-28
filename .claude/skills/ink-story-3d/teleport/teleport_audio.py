# teleport_audio.py : original music + effects for the teleport film, all synthesised here, mixed under the voice
#   py/bin/python teleport_audio.py [cues.json] [voice48.wav] [master.wav]     (voice file may be missing: then no voice)
#   py/bin/python teleport_audio.py list                                       (names of effects and music moods)
# cues.json = {"dur":s,"sections":{mood:start,...},"cues":[[seconds,"name",gain],[seconds,"name",gain,length],...]}
#   a mood used twice: write "wonder","wonder2"... ; length only matters for the effects marked * in the list
# voice48.wav = raw narration already on film time, 48 kHz. It is cleaned here with the accepted voice_clean.py settings.
# also writes out/music.wav out/fx.wav out/voice.wav (parts exactly as they sit in the master, before the limiter)
import sys,os,re,json,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter,fftconvolve,resample_poly
from scipy.ndimage import maximum_filter1d,minimum_filter1d,uniform_filter1d
sr=48000;TAU=2*np.pi;R=np.random.default_rng(7)
MUSIC_UNDER=18.0;FX_DIP=4.5;LUFS=-14.0;PEAK=-1.5;VREF=.10   # dB, dB, LUFS, dBTP, voice rms while speaking
def flt(x,f,k,o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
bp=lambda x,a,b,o=2:flt(x,[a,b],'band',o);lp=lambda x,a,o=2:flt(x,a,'low',o);hp=lambda x,a,o=2:flt(x,a,'high',o)
tt=lambda d:np.arange(int(d*sr))/sr;nz=lambda d:R.normal(size=int(d*sr));hz=lambda m:440*2**((m-69)/12)
sweep=lambda d,P:np.sin(TAU*np.cumsum(np.interp(tt(d),[a*d for a,_ in P],[f for _,f in P]))/sr)
shape=lambda d,P:np.interp(tt(d),[a*d for a,_ in P],[g for _,g in P])
edge=lambda t,d:np.minimum(1,t/.0006)*np.clip((d-t)/.006,0,1)
def ring(fs,d,dec):t=tt(d);return edge(t,d)*sum(a*np.sin(TAU*f*t+i)*np.exp(-t*dec*(1+i*.25))for i,(f,a)in enumerate(fs))*np.minimum(1,t/.0015)
def add(x,t,s,g=1):
    i=int(t*sr);s=s[:max(0,len(x)-i)];x[i:i+len(s)]+=s*g
    return x
def thud(f=70,d=.4,dec=11):t=tt(d);return edge(t,d)*(np.sin(TAU*(f*t+f*.7*(1-np.exp(-t*26))/26))*np.exp(-t*dec)+.25*lp(nz(d),700)*np.exp(-t*30))
def clank(f,d=.6,dec=9):return ring([(f,1),(f*1.51,.7),(f*2.37,.5),(f*3.73,.3),(f*5.1,.15)],d,dec)+.3*hp(nz(d),2500)*np.exp(-tt(d)*180)*edge(tt(d),d)
def grain(f,d):t=tt(d);return np.sin(TAU*f*t)*np.sin(np.pi*t/d)**2

# ---------- effects: name -> (default length or None, level in dB against the voice, pan, maker)
def latch(d):x=np.zeros(int(.5*sr));add(x,0,clank(420,.25,20),.6);add(x,.07,clank(230,.4,12),.8);return add(x,.07,thud(72,.4),1.1)
def door(d):
    x=np.zeros(int((d+.55)*sr));s=bp(nz(d),220,1500)*.5+.35*sweep(d,[(0,95),(.2,150),(.85,150),(1,80)]);s+=.18*sweep(d,[(0,280),(.2,450),(.85,450),(1,240)])
    add(x,0,s*shape(d,[(0,0),(.10,1),(.85,.9),(1,.1)]),.55);return add(x,d-.03,latch(0),1.0)
def hum(d):
    f=[(0,82),(.25,92),(1,185)];x=sweep(d,f)+.5*sweep(d,[(a,2.01*q)for a,q in f])+.30*sweep(d,[(a,3.98*q)for a,q in f])+.12*sweep(d,[(a,8.03*q)for a,q in f])
    t=tt(d);x*=1+.22*np.sin(TAU*np.cumsum(np.interp(t,[0,d],[3,9]))/sr);return x*shape(d,[(0,0),(.12,.45),(.9,1),(1,0)])
def atoms(d,back=False):
    x=np.zeros(int((d+.25)*sr));n=int(d*85)
    for k in range(n):
        u=(k+R.uniform())/n;f=(900+2600*(1-u if back else u))*R.choice([1,1.125,1.25,1.5,1.875]);q=(1-u)**.6 if not back else .35+.65*u
        add(x,u*d,grain(f,R.uniform(.03,.08)),R.uniform(.35,1)*(.25+.75*q))
    b=bp(nz(d),2400,7000)*.10*shape(d,[(0,0),(.12,1),(.6,.7),(1,0)]);return add(x,0,b if not back else b[::-1])
def beam(d):
    x=bp(nz(d),300,2600)*.55*shape(d,[(0,0),(.10,1),(.4,.5),(1,0)])+.6*sweep(d,[(0,180),(.12,760),(1,420)])*shape(d,[(0,0),(.08,1),(.35,.45),(1,0)])
    x+=.30*sweep(d,[(0,270),(.12,1140),(1,630)])*shape(d,[(0,0),(.08,1),(.3,.35),(1,0)]);return add(x,.05,thud(48,.7,6),.9)
def build(d):
    x=sum(a*sweep(d,[(0,f),(1,f*2)])for f,a in((110,.8),(165,.5),(220,.45),(331,.22)));t=tt(d);x*=1+.35*np.sin(TAU*np.cumsum(np.interp(t,[0,d],[4,17]))/sr)
    return (x+.25*bp(nz(d),600,3000))*shape(d,[(0,0),(.5,.35),(.95,1),(1,0)])
def clap(d):
    x=np.zeros(int((d+.2)*sr));p=[(R.uniform(3.6,4.9),R.uniform(0,.3),R.uniform(750,1500),R.uniform(.4,1))for _ in range(7)]
    for r,o,f,g in p:
        t=o
        while t<d-.02:
            q=tt(.09);s=bp(nz(.09),f*.62,f*1.9)*np.minimum(1,q/.0015)*np.exp(-q*62);e=min(1,t/.35+.35)*min(1,(d-t)/.6);add(x,t,s,g*e*R.uniform(.7,1));t+=1/r*R.uniform(.93,1.07)
    return lp(x,5200)
def rover(d):
    f=[(0,48),(.18,74),(.85,74),(1,52)];x=sum(a*sweep(d,[(u,q*m)for u,q in f])for m,a in((1,.9),(2,.6),(3,.40),(5,.22),(8,.16),(11.3,.07)));t=tt(d);x*=1+.18*np.sin(TAU*9.2*t)
    for k in np.arange(.25,d-.2,.41):add(x,k,lp(thud(95,.2,20),900),.5)      # wheels over small stones
    return (x+.10*bp(nz(d),400,1500))*shape(d,[(0,0),(.12,1),(.88,.9),(1,0)])
def fork(d):x=np.zeros(int(.7*sr));add(x,0,ring([(2350,1),(3720,.6),(5480,.35),(7010,.15)],.45,14),.8);add(x,0,ring([(980,1),(1610,.4)],.15,32),.6);return add(x,.24,ring([(2620,1),(4100,.5),(5900,.25)],.35,20),.45)
def ticks(d):                                                              # counter runs up, faster and faster, ding on the last number
    x=np.zeros(int((d+1.3)*sr));t=0;k=0
    while t<d-.04:add(x,t,ring([(1250+500*t/d,1),(2900,.4)],.035,110),.8+.3*t/d);t+=max(.035,.15*(1-t/d)**1.1);k+=1
    return add(x,d,ring([(1568,1),(3136,.45),(4710,.25),(6280,.1)],1.25,4.2),1.0)
def breaker(d):x=np.zeros(int(1.0*sr));add(x,0,hp(nz(.03),900)*np.exp(-tt(.03)*150)*edge(tt(.03),.03),.8);add(x,.002,thud(46,.9,5),1.2);add(x,.004,clank(170,.8,8),.4);return add(x,.01,sweep(.5,[(0,240),(1,45)])*shape(.5,[(0,0),(.03,1),(1,0)]),.5)
def sparks(d):
    x=np.zeros(int((d+.1)*sr));t=0
    while t<d:
        for j in range(R.integers(4,12)):q=tt(.014);add(x,t+R.uniform(0,.10),hp(nz(.014),1800)*np.minimum(1,q/.0008)*np.exp(-q*260),R.uniform(.25,1)*(1-.6*t/d))
        h=.10;add(x,t,bp(np.sign(np.sin(TAU*100*tt(h))),700,4200)*shape(h,[(0,0),(.1,1),(1,0)]),.30*(1-.6*t/d));t+=R.uniform(.13,.36)
    return x
def alarm(d):
    x=np.zeros(int((d+.1)*sr));k=0
    for t in np.arange(0,d-.3,.72):
        for j,f in enumerate((622,466)):s=np.tanh(1.6*np.sin(TAU*f*tt(.31)))+.25*np.sin(TAU*2*f*tt(.31));add(x,t+.33*j,lp(s,2600)*shape(.31,[(0,0),(.05,1),(.85,.9),(1,0)]))
    return x*np.interp(np.arange(len(x))/sr,[0,max(.1,d-1),d],[1,.8,.35])
def knock(d):x=np.zeros(int(.4*sr));add(x,0,thud(150,.2,24),1);return add(x,0,ring([(520,1),(1180,.55),(2130,.22)],.3,24),.55)
def knocks(d):
    x=np.zeros(int((d+.4)*sr))
    for j,k in enumerate(np.arange(0,max(d,.01),.24)):
        if j%5<3:add(x,k,knock(0),1-.12*(j%5))
    return x
def step(d):x=np.zeros(int(.24*sr));add(x,0,thud(105,.16,24),1);add(x,0,bp(nz(.035),500,2100)*shape(.035,[(0,0),(.05,1),(1,0)]),.45);return add(x,.075,bp(nz(.05),700,2600)*shape(.05,[(0,0),(.3,1),(1,0)]),.22)
def steps(d):
    x=np.zeros(int((d+.3)*sr))
    for j,k in enumerate(np.arange(0,max(d,.01),.54)):add(x,k,step(0),(.92,1)[j%2]*(.6+.4*min(1,k/max(d,.1)*1.5)))
    return x
def cover(d):x=np.zeros(int(.4*sr));add(x,0,ring([(1750,1),(3900,.5)],.05,60),.5);add(x,.10,ring([(1150,1),(2650,.55),(4400,.25)],.14,34),1);return add(x,.10,thud(140,.12,30),.6)
def heart1():x=np.zeros(int(.62*sr));add(x,0,lp(thud(58,.3,14),420),1);add(x,0,lp(thud(116,.2,18),700),.30);add(x,.21,lp(thud(50,.35,14),380),.72);return add(x,.21,lp(thud(104,.2,18),700),.20)
def heart(d):
    x=np.zeros(int((d+.65)*sr))
    for k in np.arange(0,max(d-.3,.01),.78):add(x,k,heart1())
    return x
def endhit(d):x=np.zeros(int(2.6*sr));add(x,0,thud(44,2.2,2.6),1);add(x,0,ring([(110,1),(220,.5),(233,.35),(466,.12)],2.5,1.9),.55);return x*shape(2.6,[(0,1),(.7,.8),(1,0)])
def spop(d):t=tt(.12);return np.sin(TAU*np.cumsum(np.linspace(320,760,len(t)))/sr)*np.sin(np.pi*t/.12)**.7
def sclick(d):x=np.zeros(int(.10*sr));add(x,0,ring([(900,1),(2070,.5),(3510,.25)],.06,45),1);return add(x,.015,ring([(1500,1),(3450,.5)],.05,45),.55)
def sbell(d):
    x=np.zeros(int(1.1*sr))
    for q in(0,.14,.28):add(x,q,ring([(2093,1),(3139,.6),(4207,.5)],.7,6))
    return x
FX={'pod_door':(.75,-5,0,door),'latch':(None,-5,0,latch),'scan_hum':(3.4,-9,0,hum),'atoms_out':(2.8,-7,0,atoms),'atoms_in':(2.8,-10,0,lambda d:atoms(d,True)),
'beam':(1.7,-3,0,beam),'buildup':(1.4,-5,0,build),'clap':(2.2,-11,.15,clap),'rover':(1.9,-9,-.15,rover),'fork':(None,-6,.2,fork),'ticks':(1.2,-6,0,ticks),
'breaker':(None,1,0,breaker),'sparks':(1.6,-6,.25,sparks),'alarm':(3.0,-14,-.2,alarm),'knock':(.7,-5,0,knocks),'steps':(1.6,-4,.25,steps),'cover_click':(None,-6,.1,cover),
'heartbeat':(3.0,-5,0,heart),'end_hit':(None,-4,0,endhit),'sub_pop':(None,-8,0,spop),'sub_click':(None,-6,0,sclick),'sub_bell':(None,-11,.15,sbell)}
LONG='pod_door scan_hum atoms_out atoms_in beam buildup clap rover ticks sparks alarm knock steps heartbeat'.split()

# ---------- music: each mood starts exactly on its section, its bars are stretched a little so they end with it
def pluck(m,d=1.5,br=1):t=tt(d);f=hz(m);return(np.sin(TAU*f*t+.8*br*np.exp(-t*9)*np.sin(TAU*2*f*t))*np.exp(-t*3.4)+.20*br*np.sin(TAU*2*f*t)*np.exp(-t*7))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.1)
def bell(m,d=2.6):t=tt(d);f=hz(m);return(np.sin(TAU*f*t)+.35*np.sin(TAU*2.01*f*t)*np.exp(-t*3)+.12*np.sin(TAU*3.98*f*t)*np.exp(-t*7))*np.exp(-t*1.7)*np.minimum(1,t/.010)*np.minimum(1,(d-t)/.4)
def low(m,d,a=.25):t=tt(d);f=hz(m);return(np.sin(TAU*f*t)+.40*np.sin(TAU*2*f*t+.4)+.14*np.sin(TAU*3*f*t))*np.minimum(1,t/a)*np.minimum(1,(d-t)/.6)
def pad(m,d,a=.6):t=tt(d);f=hz(m);x=sum(np.sin(TAU*f*c*t+p)+.28*np.sin(TAU*2*f*c*t+p)for c,p in((1,0),(1.0035,1.3),(.9968,2.2)))/3;return x*np.minimum(1,t/a)*np.minimum(1,(d-t)/.8)
# chords: [bass, notes...]; one per bar
MOOD={'curious':dict(bar=2.2,ch=[[48,60,64,67,71,74,76],[45,57,60,64,67,72,76],[53,60,65,69,72,76,79],[43,59,62,67,71,74,79]],lvl=1),
'wonder':dict(bar=2.6,ch=[[41,57,60,64,67,72,76],[43,59,62,67,71,74,79],[45,57,60,64,71,72,76],[40,59,64,67,71,76,79]],lvl=1.1),
'light':dict(bar=2.0,ch=[[48,60,64,67,72,74,76],[43,59,62,67,71,74,79],[41,57,60,65,69,72,76],[43,59,62,67,71,74,77]],lvl=.95),
'tension':dict(bar=2.4,ch=[[38,50,57,62,65,69,74],[38,50,58,62,65,70,74],[39,51,58,63,67,70,75],[37,49,57,61,64,69,73]],lvl=1.1),
'uneasy':dict(bar=3.0,ch=[[38,57,62,65,69,76],[34,58,62,65,69,74],[40,55,58,62,67,73]],lvl=.85)}
def music(sec,D,n):
    M=np.zeros((n,2));S=sorted((float(t),re.sub(r'\d+$','',k))for k,t in sec.items())
    def put(t,s,g,pan=0):
        i=int(t*sr);s=s[:max(0,n-i)];a=(pan+1)*np.pi/4;M[i:i+len(s),0]+=s*g*np.cos(a);M[i:i+len(s),1]+=s*g*np.sin(a)
    for q,(a,k) in enumerate(S):
        e=S[q+1][0]if q+1<len(S)else D
        if e-a<.3:continue
        o=MOOD[k];nb=max(1,round((e-a)/o['bar']));B=(e-a)/nb;last=q+1==len(S)
        for b in range(nb):
            c=o['ch'][b%len(o['ch'])];t=a+b*B;g=o['lvl'];u=b/max(1,nb-1);fin=last and b==nb-1;L=B+(.7 if not fin else 0);h=B/8
            if k in('curious','light'):
                put(t,low(c[0],L),.34*g);[put(t,pad(m,L),.055*g,p)for m,p in((c[1],-.4),(c[3],.4))]
                for j in range(8):
                    if k=='light'or j not in(3,6):put(t+j*h,pluck(c[1+(0,2,4,3,5,2,4,1)[j]%(len(c)-1)]),(.46,.30)[j%2]*g,.4*np.sin(j*1.3+b))
                if b%2==1:put(t+5*h,bell(c[-1]+12),.07*g,.4)
            elif k=='wonder':
                put(t,low(c[0],L),.40*g);[put(t,pad(m,L,.8),.13*g*(.7+.3*u),p)for m,p in((c[1],-.5),(c[2],.5),(c[4],-.2),(c[5],.2))]
                for j in range(16):put(t+j*h/2,pluck(c[1+(0,1,2,3,4,5,4,3,2,3,4,5,4,3,2,1)[j]],1.2,.7),(.26,.17)[j%2]*g,.6*np.sin(j*.7))
                put(t,bell(c[-1]+12),.13*g,.3);put(t+B/2,bell(c[-2]+12),.08*g,-.3)
            elif k=='tension':
                put(t,low(c[0],L),.42*g);put(t,low(c[0]+12,L),.16*g);[put(t,pad(m,L,.9),.10*g,p)for m,p in((c[1]+12,-.4),(c[3],.4))]
                for j in range(8):put(t+j*h,pluck(c[1]if j%4 else c[2],.7,1.2),(.50,.24,.32,.24)[j%4]*g*(.8+.2*u),(-.2,.2)[j%2]);put(t+j*h,low(c[0]+12,min(.32,h),.012)*np.exp(-tt(min(.32,h))*9),.30*g)
                put(t+3*h,pluck(c[6]+(1 if b%2 else 0),1.4,.5),.13*g,.4);put(t+3.5*h,pluck(c[6],1.4,.5),.10*g,-.4)
            else:
                put(t,low(c[0]if c[0]>36 else c[0]+12,L),.34*g);[put(t,pad(m,L,1.0),.11*g,p)for m,p in((c[1],-.5),(c[3],.5),(c[4],0))]
                for j,x in((0,5),(3,4),(5,3)):put(t+j*h,bell(c[min(x,len(c)-1)]+(12 if j else 0),2.8),(.20,.11,.09)[(0,3,5).index(j)]*g,(-.3,.35,0)[(0,3,5).index(j)])
    N=int(1.6*sr);ir=R.normal(size=(N,2))*np.exp(-np.arange(N)/sr*4.2)[:,None];ir=np.stack([lp(hp(ir[:,c],220),4200)for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
    M=M+.33*np.stack([fftconvolve(M[:,c],ir[:,c])[:n]for c in(0,1)],1)
    # slow leveller: no mood jumps out or falls away
    w=int(1.6*sr);e=np.sqrt(uniform_filter1d((M**2).mean(1),w,mode='nearest')+1e-12);g=(np.median(e)/e)**.55;return M*uniform_filter1d(np.clip(g,.4,2),w//2,mode='nearest')[:,None]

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
def cue(c):   # one effect of the cue file -> start sample, stereo sound
    d0,lv,pan,fn=FX[c[1]];s=fn(float(c[3])if len(c)>3 and d0 else d0);m=int(.012*sr);s=s-lp(s,18,1);s[:24]*=np.linspace(0,1,24);s[-m:]*=np.linspace(1,0,m)
    s=s/np.sqrt(uniform_filter1d(s*s,int(.05*sr),mode='constant').max())*VREF*10**(lv/20)*c[2];a=(pan+1)*np.pi/4;return int(round(c[0]*sr)),s[:,None]*np.array([np.cos(a),np.sin(a)])
def main():
    A=sys.argv[1:]
    if A[:1]==['list']:print('effects:',*[k+('*'if k in LONG else'')for k in FX]);print('moods:',*MOOD);return
    cp,vp,op=(A+['cues.json','voice48.wav','master.wav'][len(A):])[:3];J=json.load(open(cp));D=float(J['dur']);n=int(round(D*sr))
    bad=sorted({c[1]for c in J['cues']if c[1]not in FX}|{k for k in J['sections']if re.sub(r'\d+$','',k)not in MOOD})
    if bad:sys.exit('unknown names: %s\neffects: %s\nmoods: %s'%(bad,' '.join(FX),' '.join(MOOD)))
    late=[c for c in J['cues']if not 0<=c[0]<D]
    if late:sys.exit('cues outside the film: %s'%late)
    F=np.zeros((n,2))
    for c in J['cues']:
        i,s=cue(c);s=s[:n-i];F[i:i+len(s)]+=s
    has=os.path.exists(vp);V=np.zeros(n);act=np.zeros(n,bool)
    if has:
        v=readwav(vp)
        if len(v)>n+sr//5 and np.abs(v[n:]).max()>.02:print('WARNING: the voice runs %.2f s past the end of the film and is cut there'%((len(v)-n)/sr))
        v=clean(v);V=np.r_[v,np.zeros(n)][:n];V[-576:]*=np.linspace(1,0,576);act=uniform_filter1d(np.abs(V),sr//10)>.02;V*=VREF/np.sqrt((V[act]**2).mean())
    rm=lambda x:np.sqrt((x**2).mean()+1e-15);M=music(J['sections'],D,n);M*=VREF*10**(-MUSIC_UNDER/20)/rm(M[act]if has else M)
    k=uniform_filter1d(maximum_filter1d(act.astype(float),int(.25*sr)),int(.12*sr));F*=10**(-FX_DIP*k/20)[:,None];VV=np.stack([V,V],1);f=np.ones(n);m=int(.35*sr);f[-m:]=np.linspace(1,0,m)**1.3;f[:240]=np.linspace(0,1,240);M*=f[:,None];F*=f[:,None];mix=VV+M+F
    c=10**((PEAK-.1)/20);G=1.
    for _ in range(8):o,gr=limit(mix*G,c);e=LUFS-lufs(o);G*=10**(e/20)
    o,gr=limit(mix*G,c)
    q=np.clip(np.round(o*32767+R.uniform(-.5,.5,o.shape)+R.uniform(-.5,.5,o.shape)),-32768,32767).astype(np.int16);wavfile.write(op,sr,q);od=os.path.join(os.path.dirname(os.path.abspath(op)),'out');os.makedirs(od,exist_ok=True)
    for nm,x in(('music',M),('fx',F),('voice',VV)):wavfile.write(os.path.join(od,nm+'.wav'),sr,(x*G).astype(np.float32))
    db=lambda x:20*np.log10(rm(x));y=q/32768.
    print('%s %.2f s, %s, %.2f LUFS, true peak %.2f dB, limiter at most %.1f dB'%(op,n/sr,'with voice'if has else'NO VOICE',lufs(y),20*np.log10(tpeak(y)),gr))
    if has:print('while speaking: music %.1f dB, effects %.1f dB against the voice'%(db(M[act])-db(VV[act]),db(F[act])-db(VV[act])))
if __name__=='__main__':main()
