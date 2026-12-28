import os,sys,numpy as np
from PIL import Image,ImageFilter
Q=sys.argv[1];P='www/ph';I=lambda p,s=None:(lambda a:a.resize(s,Image.LANCZOS) if s else a)(Image.open(p).convert('RGB'))
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
srg=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,1e-9,None)**(1/2.4)-.055)
hx=lambda h:lin(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.)
A=lambda im:np.asarray(im,np.float32)/255
def out(name,d,n,r,col,k,hue,ao=.7,flat=0):
    L=lin(d);m=L.mean((0,1));R=L/m;g=R@np.array([.2126,.7152,.0722]);
    if flat:# take out big light/dark patches
        q=Image.fromarray((np.clip(g/3,0,1)*255).astype('uint8'));w=q.size[0];t=Image.new('L',(w*3,q.size[1]*3));[t.paste(q,(i*w,j*q.size[1])) for i in range(3) for j in range(3)]
        b=np.asarray(t.filter(ImageFilter.GaussianBlur(w/10)).crop((w,q.size[1],2*w,2*q.size[1])),np.float32)/255*3;f=(1-flat)+flat/np.clip(b,.2,9);g=g*f;R=R*f[...,None]
    g=g[...,None];R=np.clip(R/np.clip(g,.02,None),.3,3)**hue*np.clip(g,.02,8)**k;a=r[...,0:1];R=R*(1-ao+ao*a/a.mean());R/=R.mean((0,1));o=srg(np.clip(R*hx(col),0,1))
    os.makedirs(f'{P}/{name}',exist_ok=True)
    for a_,f in((o,'d'),(n,'n'),(r,'r')):Image.fromarray((np.clip(a_,0,1)*255).round().astype('uint8')).save(f'{P}/{name}/{f}.jpg',quality=93)
    print(name,o.shape,'std',o.std().round(3))
S=lambda i,b=Q:[A(I(f'{b}/{i}/{f}.jpg',(2048,2048))) for f in'dnr']
# single boards cut from a photographed plank wall: seams left out, strips blended side by side
p=S('brown_planks_03');sm=p[0].mean(2).mean(0);dark=[x for x in range(2,2046) if sm[x]<.55*np.median(sm) and sm[x]==sm[max(0,x-40):x+40].min()];print('seams',dark)
st=[(a+22,b-22) for a,b in zip(dark,dark[1:]) if b-a>120];w=170;bl=24;N=6
def strips(a):
    o=np.zeros((2048,N*(w-bl),3),np.float32);k=np.zeros((1,N*(w-bl),1),np.float32)
    for i in range(N):
        x0,x1=st[i%len(st)];c=(x0+x1)//2;s=a[:,c-w//2:c+w//2]
        if i>=len(st):s=s[::-1]
        ww=np.minimum(np.minimum(np.arange(w)+1,w-np.arange(w))/bl,1)[None,:,None]
        ix=(i*(w-bl)+np.arange(w))%o.shape[1];o[:,ix]+=s*ww;k[:,ix]+=ww
    return np.asarray(Image.fromarray((o/k*255).astype('uint8')).resize((1024,2048),Image.LANCZOS),np.float32)/255
b=[strips(a) for a in p]
# grain ends meet top to bottom
f=np.linspace(0,1,160)[:,None,None]
for i in range(3):b[i][-160:]=b[i][-160:]*(1-f)+b[i][:160][::-1]*f
out('pw',*b,'d2ccc6',.80,.5,.9,.5)
out('pfloor',*S('raked_dirt'),'ae744c',1.0,.55,.9,.3)
out('phay',*S('thatch_roof_angled'),'bd7c38',.95,.3,.9,.5)
out('psand',*S('dense_sand',P),'b8957a',1.1,.5,.9,.4)
out('pbrick',*S('brick_floor_003'),'a4695e',1.15,1.1,.9,.2)
out('pgrass',*S('leafy_grass',P),'579c33',.8,.12,.9,.5)
out('pmud',*S('muddy_tracks',P),'6e5d54',1.25,.25,.9,.3)
