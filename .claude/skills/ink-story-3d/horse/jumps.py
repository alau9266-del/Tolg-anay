# jumps.py film.mp4 : sudden picture jumps that are not cuts
import subprocess as sp,numpy as np,json,sys
r=sp.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=72:128,format=gray','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(r,np.uint8).reshape(-1,128,72).astype(float);d=np.abs(np.diff(f,axis=0)).mean((1,2));S=json.load(open('src/film.json'))['shots'];cut={round(s[1]*30) for s in S}|{round(S[-1][2]*30)}
for i in range(2,len(d)-2):
    if i+1 in cut or i in cut or i+2 in cut:continue
    m=np.median(d[max(0,i-6):i+7])
    if d[i]>3 and d[i]>3*m:print('jump %.2fs %.1f vs %.1f'%((i+1)/30,d[i],m))
