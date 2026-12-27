import json,subprocess as sp,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
sp.run(['ffmpeg','-v','error','-y','-i','narration.mp3','-ac','1','-ar','48000','-c:a','pcm_s16le','nar48.wav'],check=True)
sr,v=wavfile.read('nar48.wav');v=v/32768.;W=json.load(open('words_raw.json'));h=480
E=np.array([np.sqrt((v[i*h:(i+1)*h]**2).mean()+1e-12) for i in range(len(v)//h)]);th=np.percentile(E,95)*.03
q=E<th;runs=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]:j+=1
        runs.append((i*.01,j*.01));i=j
    else:i+=1
cut=[]
for a,b in runs:
    if b-a<.10:continue
    p=[w for w in W if w[1]<(a+b)/2-.02];w=p[-1][0] if p else ''
    keep=.05 if not p else .18 if w[-1] in '.?!' else .10
    if b>=len(v)/sr-.03:continue
    if b-a>keep:m=keep*.6;cut.append((a+m,b-(keep-m)))
f=int(.006*sr);out=[];pos=0
def app(x):
    global out
    if len(out):x=x.copy();o=out[-1];c=np.linspace(0,1,f);o[-f:]=o[-f:]*(1-c)+x[:f]*c;out.append(x[f:])
    else:out.append(x.copy())
for a,b in cut:app(v[int(pos*sr):int(a*sr)]);pos=b
app(v[int(pos*sr):]);x=np.concatenate(out)
def mp(t):
    r=t
    for k,(a,b) in enumerate(cut):
        if t>=b:r-=(b-a)+.006
        elif t>a:r-=(t-a)
    return max(0,r)
W2=[[w,round(mp(a),3),round(mp(b),3)] for w,a,b in W]
bp=lambda x,a,b:sosfiltfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
x=sosfiltfilt(butter(2,80,'high',fs=sr,output='sos'),x);x=x-.18*bp(x,220,420)+.22*bp(x,2600,5500)+.10*bp(x,7000,13000)
# even level: slow gain ride toward one loudness, then a soft ceiling
e=np.sqrt(np.convolve(x**2,np.ones(sr//2)/(sr//2),'same'));g=np.clip((.13/np.maximum(e,.03))**.55,.7,1.9);x=x*g;x/=np.sqrt(np.mean(x[np.abs(x)>.02]**2))/.17;x=np.tanh(x*1.1)/1.1;x*=.9/np.abs(x).max()
wavfile.write('voice48.wav',sr,(x*32767).astype(np.int16));json.dump(W2,open('words.json','w'))
print('cuts',len(cut),'removed %.2f'%sum(b-a for a,b in cut),'len %.2f -> %.2f'%(len(v)/sr,len(x)/sr));print(' '.join(f'{t}@{a:.2f}' for t,a,b in W2))
