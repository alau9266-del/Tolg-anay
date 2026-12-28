# textures.py : gets the photo surfaces of the horse film (Poly Haven, CC0, about 60 MB) into www/ph and makes the recoloured sets. Skies are already there.
import json,os,shutil,subprocess as sp,sys,urllib.request as u,concurrent.futures as cf
import numpy as np
from PIL import Image,ImageFilter
R='www/ph';Q='ph_raw';H={'User-Agent':'texture-fetch/1.0'};g=lambda x:u.urlopen(u.Request(x,headers=H),timeout=60).read();J=lambda i:json.loads(g('https://api.polyhaven.com/files/'+i))
def put(p,url):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p+'.t','wb').write(g(url));os.replace(p+'.t',p)
def tex(i,to=R):
    f=J(i)
    for k,o in(('Diffuse','d'),('nor_gl','n'),('arm','r')):put(f'{to}/{i}/{o}.jpg',f[k]['2k']['jpg']['url'])
def mod(i):
    f=J(i)['gltf']['1k']['gltf'];put(f'{R}/{i}/m.gltf',f['url'])
    for k,v in f['include'].items():
        q=os.path.normpath(k)
        if q.startswith(('..','/')):raise ValueError(k)
        put(f'{R}/{i}/{q}',v['url'])
def hdr(i):put(f'{R}/{i}.hdr',J(i)['hdri']['1k']['hdr']['url'])
T='smooth_concrete_floor sand_01 dense_sand muddy_tracks brown_mud_03 bark_brown_02 knitted_fleece leafy_grass wood_table_001 white_planks_clean'.split()
P='brown_planks_03 raked_dirt thatch_roof_angled brick_floor_003'.split();M=['wooden_bucket_01','Lantern_01'];D='kloofendal_48d_partly_cloudy_puresky kloofendal_overcast_puresky vintage_measuring_lab machine_shop_02'.split();bad=0
with cf.ThreadPoolExecutor(8) as x:
    fs={x.submit(tex,i):i for i in T}|{x.submit(tex,i,Q):i for i in P}|{x.submit(mod,i):i for i in M}|{x.submit(hdr,i):i for i in D}
    for q in cf.as_completed(fs):
        try:q.result()
        except Exception as e:bad+=1;print('FAIL',fs[q],repr(e)[:140])
if bad:sys.exit('run it again')
L=lambda i:np.asarray(Image.open(f'{R}/{i}/d.jpg').convert('L')).astype('f4')
def neutral(name,src,v):# grain only: the colour comes from the material
    os.makedirs(f'{R}/{name}',exist_ok=True);Image.fromarray(np.stack([v]*3,2).astype('u1')).save(f'{R}/{name}/d.jpg',quality=92)
    for k in 'nr':shutil.copy(f'{R}/{src}/{k}.jpg',f'{R}/{name}/{k}.jpg')
a=L('wood_table_001');b=np.asarray(Image.fromarray(a.astype('u1')).filter(ImageFilter.GaussianBlur(60))).astype('f4');neutral('woodn','wood_table_001',np.clip(205+(a-b)*1.5,60,255))
a=L('white_planks_clean');neutral('whiten','white_planks_clean',np.clip(a/a.mean()*215,0,255))
sp.run([sys.executable,'pbrprep.py',Q],check=True);print('textures ready')
