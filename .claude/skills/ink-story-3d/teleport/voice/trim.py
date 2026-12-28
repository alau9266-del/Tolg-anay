# last pass: no silence longer than .13 s anywhere (.17 between sentences around the subscribe call)
import json,numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d as uf
sr=48000;r=wavfile.read('film_raw.wav')[1]/32768.;c=wavfile.read('film_clean.wav')[1]/32768.;W=json.load(open('words.json.film'))
q=np.sqrt(uf(c*c,480)+1e-12)<.012;e=np.flatnonzero(np.diff(np.r_[0,q.astype(int),0]));cut=[]
for a,b in zip(e[::2],e[1::2]):
    if b-a<=.13*sr or b>=len(c)-10:continue
    s=a/sr;k=.17 if 3.7<s<4.1 or 6.3<s<6.8 else .115;m=int(k*sr*.55);cut.append((a+m,b-(int(k*sr)-m)))
o=[];p=0;f=288;R=np.linspace(0,1,f);out=np.zeros(0)
def app(x):
    global out
    if len(out):x=x.copy();t=out[-f:]*(1-R)+x[:f]*R;out=np.r_[out[:-f],t,x[f:]]
    else:out=x.copy()
for a,b in cut:app(r[p:a]);p=b
app(r[p:])
mp=lambda t:t-sum((min(max(t*sr,a),b)-a)/sr+(.006 if t*sr>=b else 0) for a,b in cut)
json.dump([[w,round(mp(a),3),round(mp(b),3)] for w,a,b in W],open('words.film.json','w'));wavfile.write('film_raw2.wav',sr,(out*32767).astype(np.int16));print(len(cut),'cuts, len %.2f'%(len(out)/sr))
