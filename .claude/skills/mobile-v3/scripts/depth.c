/* Optional CPU depth pass. Array sizes checked by caller. */
#include <math.h>
#include <stdint.h>
#ifdef _WIN32
__declspec(dllexport)
#endif
void paint(int w,int h,uint8_t *img,float *depth,int n,const float *tri,const uint8_t *rgb){
 for(int k=0;k<n;k++,tri+=9,rgb+=3){
  float ax=tri[0],ay=tri[1],bx=tri[3],by=tri[4],cx=tri[6],cy=tri[7];
  float det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(fabsf(det)<.0001f)continue;
  int x0=(int)fmaxf(0,floorf(fminf(ax,fminf(bx,cx)))),x1=(int)fminf(w-1,ceilf(fmaxf(ax,fmaxf(bx,cx))));
  int y0=(int)fmaxf(0,floorf(fminf(ay,fminf(by,cy)))),y1=(int)fminf(h-1,ceilf(fmaxf(ay,fmaxf(by,cy))));
  float du=(by-cy)/det,dv=(cy-ay)/det;
  for(int y=y0;y<=y1;y++){
   float u=du*(x0+.5f-cx)+(cx-bx)*(y+.5f-cy)/det;
   float v=dv*(x0+.5f-cx)+(ax-cx)*(y+.5f-cy)/det;
   for(int x=x0;x<=x1;x++,u+=du,v+=dv){
    float a=1-u-v;
    if(u<-.00002f||v<-.00002f||a<-.00002f)continue;
    int p=y*w+x;
    float z=u*tri[2]+v*tri[5]+a*tri[8];
    if(z>depth[p]){
     depth[p]=z;
     img[p*3]=rgb[0];img[p*3+1]=rgb[1];img[p*3+2]=rgb[2];
    }
   }
  }
 }
}
