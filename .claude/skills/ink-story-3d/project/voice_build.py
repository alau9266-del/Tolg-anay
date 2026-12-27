# py/bin/python voice_build.py narration.wav words.json plan.json -> voice48.wav (mono, 48 kHz) + src/voice.json
# words.json: [[word,start,end],...] as the speech generator returned them, without [tags]
# plan.json: {"tail":1.4,"cuts":[["word",nth,lead],...],"marks":{"kn":["word",nth,offset,"start|end"]}}
#   cuts: a scene starts `lead` s before that word (scene 0 starts at 0). marks: named moments the scenes use as Q.name
import sys,json,re,subprocess as sp,numpy as np
from scipy.io import wavfile
src,wj,pj=sys.argv[1:];W=json.load(open(wj));P=json.load(open(pj));sr=48000
sp.run(['ffmpeg','-v','error','-y','-i',src,'-ac','1','-ar',str(sr),'-c:a','pcm_s16le','voice48.wav'],check=True);V=wavfile.read('voice48.wav')[1]/32768.
END=np.ceil((W[-1][2]+P.get('tail',1.4))*30)/30;V=np.r_[V,np.zeros(int(sr*END)+sr)][:int(round(END*sr))]
fr=lambda x:round(round(x*30)/30,4);find=lambda w,k:[x for x in W if re.sub(r'[^\w\']','',x[0]).lower()==w.lower()][k]
cl=[];cur=[]
for w in W:
    cur.append(w)
    if re.search(r'[.,?!:]$',w[0]):cl.append(dict(t=cur[0][1],words=cur));cur=[]
if cur:cl.append(dict(t=cur[0][1],words=cur))
h=sr//30;e=np.array([np.sqrt((V[i*h:(i+1)*h]**2).mean()) for i in range(round(END*30))]);e/=np.percentile(e,95)
cut=[0]+[fr(find(w,k)[1]-l) for w,k,l in P['cuts']];assert cut==sorted(set(cut)),cut
T={n:float(find(w,k)[1 if s=='start' else 2]+o) for n,(w,k,o,s) in P['marks'].items()}
json.dump(dict(c=cl,env=[round(float(min(1.3,x)),3) for x in e],cut=cut+[99],END=float(END),T=T),open('src/voice.json','w'),ensure_ascii=False);wavfile.write('voice48.wav',sr,(V*32767).astype(np.int16));print('END',END,'cuts',cut,T)
