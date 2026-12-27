# py/bin/python check.py : every frame, looks for jumps (outside cuts), frozen and black frames
import json,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
V=json.load(open('src/voice.json'));n=round(V['END']*30);cut={round(c*30) for c in V['cut'][:-1]}
def g(i):
    I=Image.open(f'fr/{i:05d}.jpg');I.draft('RGB',(270,480));return np.asarray(I.convert('RGB').resize((68,120))).astype(np.float32)
A=np.stack(list(P(3).map(g,range(n))));d=np.abs(A[1:]-A[:-1]).mean((1,2,3));m=A.mean((1,2,3));med=[np.median(d[max(0,i-6):i+7]) for i in range(len(d))]
print('frames',n,'jumps outside cuts',[(i+1,round(float(d[i]),1)) for i in range(len(d)) if i+1 not in cut and d[i]>4*med[i]+3],'brightness steps',[(i+1,round(float(m[i+1]-m[i]),1)) for i in range(len(d)) if i+1 not in cut and abs(m[i+1]-m[i])>6],'frozen',[i+1 for i in range(len(d)) if d[i]<.05][:20],'black',int((m<8).sum()))
