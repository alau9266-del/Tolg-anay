# measure.py master.wav cues.json : numbers + is every cue audible at its time (uses out/*.wav beside the master)
import sys,json,os,subprocess as sp,re,numpy as np
from scipy.io import wavfile
from scipy.signal import stft
m,cu=sys.argv[1:3];sr,x=wavfile.read(m);x=x/32768.;J=json.load(open(cu));od=os.path.join(os.path.dirname(os.path.abspath(m)),'out')
r=sp.run(['ffmpeg','-hide_banner','-nostats','-i',m,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r=r[r.rfind('Summary'):]
print('ffmpeg:',re.findall(r'(?:I|LRA|Peak):\s+\S+ \S+',r),'len',len(x)/sr,'dur',J['dur'])
print('samples at full scale',int((np.abs(x)>=.999).sum()),' DC %.5f'%abs(x.mean()),' first/last sample',x[0],x[-1])
e=np.sqrt((x[:len(x)//2400*2400].reshape(-1,2400,2)**2).mean((1,2)));d=20*np.log10(e+1e-9);q=np.where(d<-55)[0]*.05;print('quietest 50 ms %.1f dB at %.2f s; blocks under -55 dB at'%(d.min(),d.argmin()*.05),q)
P={k:wavfile.read(f'{od}/{k}.wav')[1]for k in('music','fx','voice')}
for k in('music','fx'):  # click = lone jump far above its own surroundings
    y=np.abs(np.diff(P[k].mean(1),3));from_=np.lib.stride_tricks.sliding_window_view(np.pad(y,240),481)[:len(y):1] if 0 else None
    b=y[:len(y)//480*480].reshape(-1,480);pk=b.max(1);md=np.median(b,1);near=np.minimum(np.r_[pk[2:],0,0],np.r_[0,0,pk[:-2]]);h=[i*.01 for i in np.where((pk>.004)&(pk>25*(md+1e-7))&(pk>12*(near+1e-7)))[0]]
    cs=[c[0]for c in J['cues']];print(k,'sharp jumps:',len(h),'at',[round(a,2)for a in h][:40])
import horse_audio as T
J["cues"]=[c for c in J["cues"]if c[1]!="duck"]
E=np.r_[60,np.geomspace(120,14000,22)];rest0=P['music']+P['voice'];G=None
def bands(z):f,t,Z=stft(z.mean(1),sr,nperseg=2048,noverlap=1024);return np.stack([(abs(Z[(f>=a)&(f<b)])**2).sum(0)for a,b in zip(E,E[1:])])
J["cues"]=[c for c in J["cues"]if c[1]!="duck"]
C=[T.cue(c)for c in J['cues']]
raw=np.zeros_like(P['fx'])
for i,s in C:s=s[:len(raw)-i];raw[i:i+len(s)]+=s
G=np.sqrt((P['fx']**2).sum()/(raw**2).sum())
print('each cue alone against music+voice+all other effects, first 0.6 s: level dB (50 ms peak, all bands) against the rest at that moment; clearest band')
for c,(i,s) in zip(J['cues'],C):
    n=int(.7*sr);z=np.zeros((n,2));s=s[:min(n,len(raw)-i)];z[:len(s)]=s*G;o=np.zeros((n,2));q=(rest0+(raw*G))[i:i+n];o[:len(q)]=q;o-=z
    a,b=bands(z),bands(o);k=a.sum(0).argmax();r=10*np.log10(a[:,k]/(b[:,k]+1e-5*a[:,k].max()));v=np.where(a[:,k]>a[:,k].max()*.05,r,-99)
    print('%6.2f %-12s %6.1f dB   %5.1f dB at %d Hz %s'%(c[0],c[1],10*np.log10(a[:,k].sum()/b[:,k].sum()),v.max(),E[v.argmax()],''if v.max()>6 else'<-- WEAK'))
