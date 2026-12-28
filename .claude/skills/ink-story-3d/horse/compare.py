# compare.py film.mp4 approved_preview.mp4 : lists frames that differ from the approved preview (damaged by the render, or changed on purpose)
import subprocess as sp,numpy as np,sys
from concurrent.futures import ThreadPoolExecutor as T
def rd(a):
    r=sp.run(['ffmpeg','-v','error','-i',a,'-vf','scale=54:96:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,96,54,3).astype(float)
with T(2) as t:a,b=t.map(rd,sys.argv[1:3])
n=min(len(a),len(b));c=[np.corrcoef(a[i].ravel(),b[i].ravel())[0,1] if min(a[i].std(),b[i].std())>1 else -1 for i in range(n)]
print('frames',len(a),len(b),'different:',[i for i in range(n) if c[i]<.93 or a[i].mean()<4])
