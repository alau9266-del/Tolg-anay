import subprocess as sp,json,numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d as uf
T,PT=1.04,1.01;sr=48000
def go(a,W):
    n0=len(wavfile.read(a)[1])
    sp.run(['ffmpeg','-v','error','-y','-i',a,'-af',f'rubberband=tempo={T}:pitch={PT}:transients=crisp:formant=preserved:pitchq=quality','-ar','48000','-ac','1','-c:a','pcm_s16le','t_'+a],check=True)
    x=wavfile.read('t_'+a)[1]/32768.;k=len(x)/n0
    e=np.sqrt(uf(x*x,5760)+1e-9);s=np.sqrt(uf(x*x,int(2.2*sr))+1e-9);d=20*np.log10(e/s);x=x*10**(uf(np.clip(d*.22,-2,2.2)*(d>-14),2400)/20)
    return x,[[w,a_*k,b*k] for w,a_,b in W]
x,W=go('n.wav',json.load(open('words.json')));l,LW=go('line.wav',json.load(open('line_words.json')))
i=np.where(np.abs(l)>.02)[0];o=max(0,i[0]-480);l=l[o:i[-1]+1400];l[-900:]*=np.linspace(1,0,900);LW=[[w,max(0,a-o/sr),b-o/sr] for w,a,b in LW]
act=lambda y:np.sqrt(np.mean(y[uf(np.abs(y),4800)>.03]**2));l*=act(x)/act(l)
j=[k for k,w in enumerate(W) if w[0]=='idea.'][0];g=(W[j][2]+W[j+1][1])/2;c=int(g*sr);G1,G2=int(.16*sr),int(.22*sr)
f=np.linspace(1,0,240);A=x[:c].copy();A[-240:]*=f;B=x[c:].copy();B[:240]*=f[::-1]
y=np.r_[A,np.zeros(G1),l,np.zeros(G2),B];s1=(c+G1)/sr;sh=(G1+len(l)+G2)/sr
R=[w for w in W[:j+1]]+[[w,a+s1,b+s1] for w,a,b in LW]+[[w,a+sh,b+sh] for w,a,b in W[j+1:]];R=[[w,round(a,3),round(b,3)] for w,a,b in R]
y*=.92/np.abs(y).max();wavfile.write('film_raw.wav',sr,(y*32767).astype(np.int16));json.dump(R,open('words.json.film','w'))
print('len %.2f s, %.0f wpm, subscribe %.2f-%.2f'%(len(y)/sr,len(R)/(len(y)/sr)*60,s1,s1+len(l)/sr))
