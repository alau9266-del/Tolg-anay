import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);w=int(1900/c);h=w*16//9;s=Image.new('RGB',(w*c,h*-(-len(f)//c)))
for i,p in enumerate(f):s.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
s.save(o,quality=90)
