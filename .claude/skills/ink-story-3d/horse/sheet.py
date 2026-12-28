import sys,glob
from PIL import Image,ImageDraw
d,o=sys.argv[1:3];F=sorted(glob.glob(d+'/0*.jpg'));w=250;h=444;n=10
if len(sys.argv)>3:F=F[int(sys.argv[3])::2]
W=Image.new('RGB',(w*n,h*((len(F)+n-1)//n)))
for i,f in enumerate(F):
    m=Image.open(f).resize((w,h),1);ImageDraw.Draw(m).text((4,4),f[-9:-4],fill='yellow');W.paste(m,(i%n*w,i//n*h))
W.save(o,quality=93)
