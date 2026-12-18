import numpy as np
from motion import unit

def timing(words,duration):
    last=0
    if not isinstance(words,list) or not words:raise ValueError('Empty timeline')
    for i,w in enumerate(words):
        if not w['word'].strip() or not last<=w['start']<w['end']<=duration:
            raise ValueError(f'Check word {i} timing')
        last=w['end']

def camera(eye,target,fov,probe):
    if not 1<fov<175:raise ValueError('Invalid lens')
    fw=unit(np.subtract(target,eye))
    right=unit(np.cross([0,1,0],fw))
    up=np.cross(fw,right)
    def project(pt):
        d=np.subtract(pt,eye)
        z=d@fw
        if not z>.08:raise ValueError('Behind near plane')
        q=2*z*np.tan(np.deg2rad(fov/2))
        return .5+d@right/q*16/9,.5-d@up/q
    for name,pt in probe.get('points',{}).items():
        x,y=project(pt)
        if not .1<=x<=.9 or not 0<=y<=1:raise ValueError(f'{name} framing {x:.3f} {y:.3f}')
        if 'band' in probe and probe['band'][0]<=y<=probe['band'][1]:raise ValueError(name+' caption overlap')
    for name,(top,chin) in probe.get('heads',{}).items():
        a,b=project(top),project(chin)
        if not all(0<=x<=1 and 0<=y<=1 for x,y in [a,b]):raise ValueError(name+' cropped')
        if not probe.get('detail') and np.linalg.norm(np.multiply(np.subtract(a,b),[9/16,1]))>.18:
            raise ValueError(name+' oversized')
    for name,(a,b,length,tol) in probe.get('links',{}).items():
        if not 0<=abs(np.linalg.norm(np.subtract(a,b))-length)<=tol:raise ValueError(name+' contact/length')
    for name,(gap,minimum) in probe.get('gaps',{}).items():
        if not np.isfinite(gap) or not gap>=minimum:raise ValueError(name+' clearance')

class Review:
    def __init__(self):
        self.report=dict(coverage={},stills={},warnings=[],visual_review='unverified')
        self.prev=None
        self.freeze=0
    def inspect(self,i,img,probe,fps,pick):
        for k in ('points','heads','links','gaps'):
            if probe.get(k):
                c=self.report['coverage']
                c[k]=c.get(k,0)+1
        frame=np.asarray(img.resize((54,96)).convert('L'),float)/255
        if frame.std()<.012:self.report['warnings'].append([i,'nearly flat'])
        if self.prev is not None:
            diff=abs(self.prev-frame).mean()
            self.freeze=self.freeze+1 if diff<.0002 else 0
            if self.freeze==max(2,round(.5*fps)):self.report['warnings'].append([i,'possible hold'])
            if diff>.23:self.report['warnings'].append([i,'cut or flash'])
        self.prev=frame
        if pick:
            c=np.asarray(img,np.float32)/255
            l=c@np.array([.2126,.7152,.0722],np.float32)
            s=(c.max(2)-c.min(2))/np.maximum(c.max(2),1e-6)
            lap=4*l[1:-1,1:-1]-l[2:,1:-1]-l[:-2,1:-1]-l[1:-1,2:]-l[1:-1,:-2]
            vals=[*np.percentile(l,[1,50,95,99]),(l>=.98).mean(),s.mean(),abs(lap).mean()]
            self.report['stills'][i]=dict(zip('p1 median p95 p99 clipped saturation contrast'.split(),[round(float(v),5) for v in vals]))
