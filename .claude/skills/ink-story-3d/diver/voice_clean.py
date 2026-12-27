# clearer narration: remove mud, bring presence up, tame s/sh, even level, no added room
# voice_clean.py [in.wav out.wav] : without arguments voice48.wav -> voice48c.wav
import sys,numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter,butter,sosfiltfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
I,O=(sys.argv[1:3]if len(sys.argv)>2 else('voice48.wav','voice48c.wav'))
sr=48000;x=wavfile.read(I)[1]/32768.
def pk(x,f,g,q):
    A=10**(g/40);w=2*np.pi*f/sr;a=np.sin(w)/2/q;c=np.cos(w);return lfilter(np.array([1+a*A,-2*c,1-a*A])/(1+a/A),np.array([1+a/A,-2*c,1-a/A])/(1+a/A),x)
def hs(x,f,g):
    A=10**(g/40);w=2*np.pi*f/sr;c=np.cos(w);a=np.sin(w)/2*2**.5;s=2*A**.5*a;b=[A*((A+1)+(A-1)*c+s),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-s)];d=[(A+1)-(A-1)*c+s,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-s];return lfilter(np.array(b)/d[0],np.array(d)/d[0],x)
def env(y,ms):n=int(sr*ms/1000);return np.sqrt(uniform_filter1d(y*y,n)+1e-12)
x=sosfiltfilt(butter(2,72,'high',fs=sr,output='sos'),x)
# breath/room noise between words goes down softly
e=env(x,40);g=np.clip((20*np.log10(e)+50)/14,0,1);g=uniform_filter1d(maximum_filter1d(g,int(.09*sr)),int(.05*sr));x=x*(.30+.70*g)
x=pk(x,280,-2.6,1.0);x=pk(x,520,-1.6,1.2);x=pk(x,3300,5.0,.75);x=pk(x,1700,1.6,1.0)
# de-ess: only when 5-9 kHz sticks out
b=sosfiltfilt(butter(3,[4900,9300],'band',fs=sr,output='sos'),x);r=20*np.log10(env(b,7)/(env(x,60)+1e-6)+1e-6);red=np.clip((r+15)*.75,0,9);red=uniform_filter1d(maximum_filter1d(red,int(.006*sr)),int(.008*sr));x=x-b*(1-10**(-red/20))
x=hs(x,10500,4.0)
# two gentle compressors
for ms,th,ra in((12,-19,2.2),(180,-22,1.6)):
    l=20*np.log10(env(x/np.abs(x).max(),ms));gr=np.maximum(0,l-th)*(1-1/ra);gr=uniform_filter1d(gr,int(.012*sr));x=x*10**(-gr/20)
x=x/np.abs(x).max()*.92;wavfile.write(O,sr,(x*32767).astype(np.int16))
