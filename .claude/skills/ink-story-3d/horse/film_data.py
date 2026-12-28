# voices -> voice48.wav (film time) + src/film.json (cuts, captions, lips, key moments)
import json,os,re,subprocess as sp,numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d as uf
sr=48000;H=os.path.abspath('../hv')+'/'
N=float(os.environ.get('N','1.17'));T={'n':(N,1.0),'hero':(1.12,1.0),'judge':(1.08,.97),'boy':(1.10,1.12)}
def load(f):
    if not os.path.exists(H+f+'.wav'):return None
    t,p=T[f];o=H+'t_'+f+'.wav';sp.run(['ffmpeg','-v','error','-y','-i',H+f+'.wav','-af',f'rubberband=tempo={t}:pitch={p}:transients=crisp:formant=preserved:pitchq=quality','-ar','48000','-ac','1','-c:a','pcm_s16le',o],check=True)
    c=H+'c_'+f+'.wav';sp.run(['py/bin/python','voice/voice_clean.py',o,c],check=True)
    x=wavfile.read(c)[1]/32768.;a=np.sqrt(uf(x*x,4800)+1e-12);return x*.12/np.sqrt((x[a>.03]**2).mean())*{'judge':1.05,'boy':1.05}.get(f,1)
X={k:load(k) for k in T}
W=[[w,a/N,b/N] for w,a,b in json.load(open(H+'words_raw.json'))]
def h(s,L):return [[w,a/s,b/s] for w,a,b in L]
HL=[h(1.12,l) for l in ([['Are',.08,.24],['you',.32,.40],['subscribed?',.48,1.28],['If',1.44,1.6],['so,',1.68,2.08],["let's",2.24,2.48],['begin!',2.72,3.10]],[['Deal!',3.52,4.32]],[['Number',4.64,4.88],['seven.',5.04,5.64],['All',5.84,6.08],['in!',6.24,6.62]],[['See',7.56,7.62],['you',7.68,7.78],['next',7.84,8.02],['week,',8.08,8.3],['kid!',8.32,8.9]],[['Oh',9.2,9.4],['no...',9.6,10.2]],[['Wait!',10.48,10.95],['Look',11.12,11.3],['at',11.36,11.48],['them!',11.56,12.0]])]
JL=[[['Huh?',.147,.52],['Is',.72,.88],['that...',1,1.32],['paint?',1.52,2.2]],[['Disqualified!',2.773,3.62],['All',3.76,3.86],['of',3.92,4.1],['you!',4.2,4.52]]]
BL=json.load(open(H+'boy.json')) if X['boy'] is not None else [[['For',0,.2],['me?',.25,.6]],[['We',0,.2],['won!',.2,.6],['We',.8,1.0],['won!',1.0,1.5]]]
S=[];c=[]
for w in W:
    c.append(w)
    if w[0][-1] in '.!?':S.append(c);c=[]
JL=[h(1.08,l) for l in JL];BL=[h(1.10,l) for l in BL];JL[0]=JL[0][1:];BL[1]=BL[1][2:];HL[5]=HL[5][1:];HL[2]=HL[2][2:];S[11]=S[11][:[w[0] for w in S[11]].index('boy,')+1]
i=[w[0] for w in S[4]].index('horse,')+1
GP=1.0;P=[('n',S[0],0.10),('hero',HL[0],0.12),('n',S[1],0.12),('n',S[2],0.05),('n',S[3],0.12),('n',S[4][:i],0.05),('n',S[4][i:],0.05),('n',S[5],0.11),('n',S[6],0.10),('n',S[7],0.05),('n',S[8],0.05),('hero',HL[2],0.12),('n',S[9],0.05),('judge',JL[0],0.09),('n',S[10],0.12),('n',S[11],0.05),('hero',HL[3],0.12),('n',S[12],0.05),('n',S[13],0.10),('n',S[14],0.05),('hero',HL[4],0.12),('n',S[15],0.12),('n',S[16],0.05),('hero',HL[5],0.06),('n',S[17],0.06),('n',S[18],0.07),('n',S[19],0.05),('n',S[20],0.11),('n',S[21],0.06),('judge',JL[1],0.12),('n',S[22],0.05),('n',S[23],0.06),('n',S[24],0.06),('boy',BL[1],0.12)]
out=np.zeros(0);G=[];t=.10
for n,(sp_,ws,g) in enumerate(P):
    x=X[sp_];a,b=ws[0][1],ws[-1][2]
    if x is None:seg=np.zeros(int((b-a)*sr));s0=a
    else:
        # limits: go outward from the word times to the nearest quiet spot
        e=np.sqrt(uf(x*x,480)+1e-12);lo=int(max(0,a-(.10))*sr);hi=int(min(len(x)/sr,b+(.22 if n==len(P)-1 else .16))*sr)
        q=np.flatnonzero(e[lo:hi]>.010);p0=lo+max(0,q[0]-int(.012*sr));p1=min(len(x),lo+q[-1]+int(.05*sr))
        # neighbours: never past the middle of the pause to the next word
        seg=x[p0:p1].copy();s0=p0/sr;f=240
        # dead air inside the sentence is shortened to .11 s
        q=np.sqrt(uf(seg*seg,480)+1e-12)<.012;ed=np.flatnonzero(np.diff(np.r_[0,q.astype(int),0]));cut=[(u+int(.035*sr),v-int(.035*sr)) for u,v in zip(ed[::2],ed[1::2]) if v-u>.08*sr]
        y=np.zeros(0);p=0;R=np.linspace(0,1,192)
        for u,v in cut+[(len(seg),len(seg))]:
            z=seg[p:u].copy()
            if len(y):y[-192:]*=1-R;z[:192]*=R;y=np.r_[y,z]
            else:y=z
            p=v
        mp=lambda t_:(t_-s0)-sum(min(max((t_-s0)*sr,u),v)-u for u,v in cut)/sr
        ws=[[w,s0+mp(a_),s0+mp(b_)] for w,a_,b_ in ws];seg=y;seg[:f]*=np.linspace(0,1,f);seg[-1200:]*=np.linspace(1,0,1200)
    k=int(t*sr);need=k+len(seg)
    if need>len(out):out=np.r_[out,np.zeros(need-len(out))]
    out[k:need]+=seg;G.append(dict(i=n,s=sp_,a=t,b=t+len(seg)/sr,w=[[w,round(t+a_-s0,3),round(t+b_-s0,3)] for w,a_,b_ in ws]));t+=len(seg)/sr+g*GP
END=np.ceil(t*30)/30;out=np.r_[out,np.zeros(int((END+.5)*sr)-len(out))];pk=np.abs(out).max();print('peak before',pk);out*=.9/pk;wavfile.write('voice48.wav',sr,(np.clip(out,-.99,.99)*32767).astype(np.int16))
at=lambda i,w:next(q[1] for q in G[i]['w'] if q[0]==w)
#      picture, place in P, word on which it cuts, who moves his lips
I=lambda sp,w,k=0:[g['i'] for g in G if g['s']==sp and any(q[0]==w for q in g['w'])][k]
C=[(1,0,"He's",0),(0,1,'Are','hero'),(2,I('n','See,'),'See,',0),(3,I('n','See,'),'is',0),(4,I('n','Nobody'),'Nobody',0),(26,I('n',"she'd"),"she'd",0),(5,I('n','buys'),'So',0),(6,I('n','paints'),'and',0),(7,I('n','By'),'By',0),(8,I('n','sweeps'),'So',0),(9,I('n','bets',1),'Then',0),(10,I('n','bets',1),'has','hero'),(11,I('n','race'),'On','judge'),(12,I('n','storm'),'And',0),(13,I('n','climbs'),'He','hero'),(14,I('n','gates'),'The',0),(15,I('n','waving'),'The',0),(16,I('n','lands'),'Then','hero'),(17,I('n','washes'),'The',0),(18,I('n','crosses'),'and',0),(19,I('n','Security'),'Security','hero'),(20,I('n','second'),'The',0),(21,I('n','third'),'The',0),(22,I('n','fourth'),'And',0),(23,I('n','idea.'),'They','judge'),(24,I('n','Five'),'Five',0),(25,I('n','cup,'),'He','boy')]
SH=[]
for n,i,w,who in C:SH.append([n,max(0,round((at(i,w)-.07)*30)/30) if SH else 0,0,who])
for a,b in zip(SH,SH[1:]+[[0,END]]):a[2]=b[1]
T_=json.load(open('caps.json'));CP=[];col=dict(n='',hero='#ffd84a',judge='#8fd6ff',boy='#ffb25e');A=[(q,g['s']) for g in G for q in g['w']];k=0
for s in T_:
    n=len(s.split());assert ' '.join(a[0][0] for a in A[k:k+n])==s,(s,A[k]);CP.append([s,A[k][0][1],A[k+n-1][0][2],col[A[k][1]]]);k+=n
assert k==len(A)
for a,b in zip(CP,CP[1:]):a[2]=min(b[1],a[2]+.35)
CP[-1][2]=END
env={}
for s in('hero','judge','boy'):
    m=np.zeros(len(out))
    for g in G:
        if g['s']==s:m[int(g['a']*sr):int(g['b']*sr)]=1
    y=out*m;L=[float(np.sqrt((y[int(j*sr/30):int(j*sr/30)+1600]**2).mean()+1e-12)) for j in range(int(END*30))];r=np.percentile([l for l in L if l>.004] or [1],90);env[s]=[round(min(1,l/r)*.95,2) if l>.12*r else 0 for l in L]
s=SH[1];senv=env['hero'][round(s[1]*30):round(s[2]*30)]
K={};exec(open('keys.py').read()) if os.path.exists('keys.py') else None
json.dump(dict(end=float(END),shots=SH,cap=CP,env=env,senv=senv,k=K,g=G),open('src/film.json','w'))
print('END',END);[print(n,round(a,2),'len %.2f'%(b-a),w) for n,a,b,w in SH]
