# words + subscribe line -> src/film.json : shots [n,start,end,offset,speed], captions, lip levels
import json,sys,numpy as np
from scipy.io import wavfile
F='voice/';W=json.load(open(F+'words.film.json'));sr,v=wavfile.read(F+'film_clean2.wav');v=v/32768.
# two short beats of picture: after "Earth." and "trips."
o=np.zeros(0);p=0;add=0
raw=wavfile.read(F+'film_raw2.wav')[1]/32768.;cl=v;X=[]
big={'idea.':.30,'begin!':.30,'minutes.':.40,'problem.':.18,'light.':.25,'original.':.25,'coffee.':.35,'too.':.35,'Earth.':.35,'trips.':.45,'breaks.':.40,'opens.':.15,'here.':.25,'job.':.30,'button.':.45,'terrified.':.15,'why?':.35}
for j,w in enumerate(W[:-1]):
    g=big.pop(w[0],None) if w[0]!='you.' else .40
    if g is None and w[0][-1] in '.?!':g=.10
    if g:X.append((j,int((W[j][2]*.5+W[j+1][1]*.5)*sr),g))
def ins(x):
    y=[];p=0;f=np.linspace(1,0,480)
    for j,c,g in X:
        a=x[p:c].copy();a[-480:]*=f
        if p:a[:480]*=f[::-1]
        y+= [a,np.zeros(int(g*sr))];p=c
    a=x[p:].copy();a[:480]*=f[::-1];return np.concatenate(y+[a])
v=ins(cl);raw=ins(raw);wavfile.write('voice48.wav',sr,(raw*32767).astype(np.int16))
W=[[w,a+sum(g for j,c,g in X if i>j),b+sum(g for j,c,g in X if i>j)] for i,(w,a,b) in enumerate(W)]
def at(k,i=0):
    k=k.split('+')
    while [w[0] for w in W[i:i+len(k)]]!=k:i+=1
    return i
P=[(0,'This',0,1),(2,'Are',0,1),(1,'Step',.9,1.1),(3,"There's",0,1.2),(4,'It',0,1.35),(5,'and+sends',0,1.1),(6,'Then',.5,1.2),(7,'On+Mars,',0,.93),(8,'Same',0,1.15),(9,'He+steps',0,1.05),(10,'So',0,1.05),(11,'dinner',.12,1.12),(12,'A+thousand',0,1.15),(13,'Until',0,1.11),(131,'It+sends+you,',0,1),(14,'The+door',0,1.2),(15,'A+man',0,1.3),(16,'We+just',.3,1.1),(17,'Now',0,1.1),(18,'Or',0,1.2)]
i=0;S=[]
for n,k,o,s in P:i=at(k,i);S.append([n,max(0,round((W[i][1]-.06)*30)/30),0,o,s]);i+=1
END=np.ceil((W[-1][2]+1.0)*30)/30
D={1:4.0,3:3.6,4:2.6,5:2.4,6:3.6,7:3.6,8:3.8,9:4.6,10:2.2,11:1.6,12:1.8,14:4.6,15:3.8,16:3.4,17:4.0,18:3.0}
for a,b in zip(S,S[1:]+[[0,END]]):
    a[2]=b[1]
    if a[0] in D:a[4]=round(min(1.12,max(.72,(D[a[0]]-a[3]-.03)/(a[2]-a[1]))),3)
T="""This machine|has killed him|a thousand times.|And he has|no idea.|Are you subscribed?|If so,|let's begin!|Step into it,|and you'll wake up|on Mars|in four minutes.|There's just one|small problem.|The machine|doesn't move you.|It scans|every atom|in your body,|and sends the list|to Mars|on a beam of light.|Then it destroys|the original.|That's you.|On Mars,|another machine|reads the list|and builds you again,|atom by atom.|Same face.|Same scar.|Same memory|of this morning's|coffee.|He steps out,|looks at his hands,|and says:|it worked!|Everyone believes him.|He believes it too.|So you do it|every day.|Work on Mars,|dinner on Earth.|A thousand trips.|Until one morning,|the machine breaks.|It sends you,|but it forgets|to destroy you.|The door opens.|You're still here.|And on the screen,|you're waving|from Mars.|A man in a white coat|walks over.|Sorry about that,|he says.|We just need|to finish the job.|And he reaches|for the red button.|Now you're terrified.|But why?|This happened to you|a thousand times.|Or did it ever|happen to you|at all?""".split('|')
C=[];k=0
for s in T:
    n=len(s.split());assert ' '.join(w[0] for w in W[k:k+n])==s,(s,W[k]);C.append([s,W[k][1],W[k+n-1][2]]);k+=n
assert k==len(W)
for a,b in zip(C,C[1:]):a[2]=min(b[1],a[2]+.35)
C[-1][2]=END
def lv(a,b):
    h=sr//30;return [float(np.sqrt((v[int(t*sr):int(t*sr)+h]**2).mean())) for t in np.arange(a,b,1/30)]
L=lv(S[1][1],S[1][2]);m=np.percentile(L,92);env=[round(min(1,x/m)*.95,2) if x>.1*m else 0 for x in L]
q=[(w,a,b) for w,a,b in W if w=='Sorry'][0];e=[w for w in W if w[0]=='that,'][0];
json.dump(dict(end=float(END),shots=S,cap=C,env=env,words=W),open('src/film.json','w'));print(END);[print(*s) for s in S];print([c[0] for c in C])
