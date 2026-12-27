import re,json,numpy as np
from scipy.io import wavfile
from pocketsphinx import Decoder,Config
TX=open('script.txt').read().replace('thirty','30').split()
sr,v=wavfile.read('nar16.wav')
nm=lambda w:{'30':'thirty'}.get(re.sub(r"[^a-z0-9']",'',w.lower()),re.sub(r"[^a-z0-9']",'',w.lower()))
d=Decoder(Config(samprate=16000,loglevel='ERROR',beam=1e-80,wbeam=1e-60,pbeam=1e-80))
ws=[nm(w) for w in TX];print('missing',[w for w in ws if d.lookup_word(w) is None])
d.set_align_text(' '.join(ws));d.start_utt();d.process_raw(v.tobytes(),full_utt=True);d.end_utt()
S=[(re.sub(r'\(\d\)','',s.word),s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if not s.word.startswith('<') and s.word not in('(NULL)',)]
print(len(S),len(ws));assert [s[0] for s in S]==ws,[(a,b) for a,b in zip(S,ws) if a[0]!=b][:5]
W=[[t,a,b] for t,(_,a,b) in zip(TX,S)];json.dump(W,open('words_raw.json','w'))
print(' '.join(f'{t}@{a:.2f}' for t,a,b in W))
# independent check: free recognition, small set of words heard
d2=Decoder(Config(samprate=16000,loglevel='ERROR'));d2.start_utt();d2.process_raw(v.tobytes(),full_utt=True);d2.end_utt();print(d2.hyp().hypstr)
