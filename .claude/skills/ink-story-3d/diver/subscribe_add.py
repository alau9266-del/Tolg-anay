# py/bin/python subscribe_add.py line.wav "Are you subscribed? If so, let's begin!" [at=3.967] [who=hero] [words.json]
# words.json = [[word,start,end],...] as heard in line.wav: exact caption times. Without it the times follow the word lengths.
# puts a spoken subscribe call into the finished sound, near the start. Run after voice_clean.py and audio.py, then build.sh.
# at = story time between two sentences. Writes master.wav (story sound kept as master_story.wav) and src/sub.json. "off" as the only argument removes it.
import sys,os,json,shutil,re,subprocess as sp,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
sr=48000
if not os.path.exists('master_story.wav') or os.path.getmtime('master.wav')>os.path.getmtime('master_story.wav')+1 and not json.load(open('src/sub.json')):shutil.copy('master.wav','master_story.wav')
if sys.argv[1]=='off':shutil.copy('master_story.wav','master.wav');open('src/sub.json','w').write('null\n');sys.exit()
wav,line=sys.argv[1:3];at=round(float(sys.argv[3]if len(sys.argv)>3 else 3.967)*30)/30;who=sys.argv[4]if len(sys.argv)>4 else'hero'
sp.run([sys.executable,'voice_clean.py',wav,'sub_clean.wav'],check=True)
M=wavfile.read('master_story.wav')[1]/32768.;v=wavfile.read('sub_clean.wav')[1]/32768.
i=np.where(np.abs(v)>.02)[0];i0=max(0,i[0]-480)/sr;v=v[max(0,i[0]-480):i[-1]+1400];v[-900:]*=np.linspace(1,0,900)
act=lambda x:np.sqrt(np.mean(x[np.convolve(np.abs(x),np.ones(4800)/4800,'same')>.03]**2))
V=wavfile.read('voice48c.wav')[1]/32768.;n=min(len(V),len(M));gain=float(np.dot(M[:n].mean(1),V[:n])/np.dot(V[:n],V[:n]));v=v*gain*act(V)/act(v)
d=len(v)/sr;s1=.45;s2=s1+d;ck=s2-.22;ln=np.ceil((s2+.95)*30)/30;N=round(ln*sr);P=np.zeros((N,2));tt=lambda d:np.arange(int(d*sr))/sr
def put(t,s,g,pan=0):
    k=int(t*sr);s=s[:N-k];P[k:k+len(s)]+=np.stack([s*(1-max(0,pan)),s*(1+min(0,pan))],1)*g
ring=lambda fs,d,dec:sum(a*np.sin(6.283*f*tt(d))*np.exp(-tt(d)*dec*(1+i*.25))for i,(f,a)in enumerate(fs))*np.minimum(1,tt(d)/.0015)
pop=np.sin(6.283*np.cumsum(np.linspace(320,760,int(.12*sr)))/sr)*np.sin(np.pi*tt(.12)/.12)**.7
put(s1,v,1);put(s1-.13,pop,.10);put(ck,ring([(900,1),(2070,.5),(3510,.25)],.06,45),.16);put(ck+.015,ring([(1500,1),(3450,.5)],.05,45),.09)
for q in(.10,.24,.38):put(ck+q,ring([(2093,1),(3139,.6),(4207,.5)],.55,6),.030,.15)
k=int(at*sr);f=int(.05*sr);A,B=M[:k].copy(),M[k:].copy();P[:f]+=M[k:k+f]*np.linspace(1,0,f)[:,None];B[:f]*=np.linspace(0,1,f)[:,None]**.5;P[-f:]+=M[k-f:k]*0
o=np.r_[A,P,B];o*=min(1,.92/np.abs(o).max());wavfile.write('master.wav',sr,(o*32767).astype(np.int16))
h=sr//30;E=[float(np.sqrt((v[a:a+h]**2).mean()))for a in range(0,len(v),h)];m=np.percentile(E,92);env=[round(min(1,e/m)*.95,2)if e>.10*m else 0 for e in E]
W=line.split();G=[];c=[]
for w in W:
    c.append(w)
    if len(' '.join(c))>=11 or w[-1]in',.!?':G.append(' '.join(c));c=[]
if c:G.append(' '.join(c))
L=[len(re.sub(r'\W','',g))+1 for g in G];t=at+s1;C=[]
for g,l in zip(G,L):e=t+d*l/sum(L);C.append({'s':g.rstrip(',.'),'t':round(t,3),'e':round(e,3)});t=e
if len(sys.argv)>5:
    Z=json.load(open(sys.argv[5]));j=0
    for c,g in zip(C,G):c['t']=round(at+s1+max(0,Z[j][1]-i0),3);j+=len(g.split());c['e']=round(at+s1+Z[j-1][2]-i0+.06,3)
    for a,b in zip(C,C[1:]):a['e']=min(a['e'],b['t'])
C[-1]['e']=round(at+ln-.35,3)
json.dump({'at':at+1e-4,'len':ln,'s1':at+s1,'s2':at+s2,'click':at+ck,'s3':at+ln-.10,'who':who,'env':env,'cap':C},open('src/sub.json','w'));print('pause %.2f s at %.2f, line %.2f s, film %.2f s'%(ln,at,d,len(o)/sr))
