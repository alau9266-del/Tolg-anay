import * as THREE from 'three';
export function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)); export const clamp=cl;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const mix=(a,b,t)=>a+(b-a)*t;
// periodic gradient noise
function perl(per,seed){const r=RNG(seed),g=[];for(let i=0;i<per*per;i++){const a=r()*6.2832;g.push(Math.cos(a),Math.sin(a))}
 return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
  const G=(i,j,dx,dy)=>{const k=2*((((yi+j)%per+per)%per)*per+((xi+i)%per+per)%per);return g[k]*dx+g[k+1]*dy};
  return mix(mix(G(0,0,fx,fy),G(1,0,fx-1,fy),u),mix(G(0,1,fx,fy-1),G(1,1,fx-1,fy-1),u),v)*1.5}}
export function fbmTile(N,base,oct,seed,sy=1){const o=new Float32Array(N*N);let amp=1,tot=0,p=base;
 for(let k=0;k<oct;k++){const f=perl(p,seed+k*17);for(let y=0;y<N;y++)for(let x=0;x<N;x++)o[y*N+x]+=amp*f(x/N*p,y/N*p*sy);tot+=amp;amp*=.52;p*=2}
 for(let i=0;i<o.length;i++)o[i]=o[i]/tot*.9+.5;return o}
// open 2D noise for the terrain
const pn=perl(256,99);export const noise2=(x,y)=>pn(x+1000,y+1000);
export const fbm=(x,y,o=5)=>{let s=0,a=1,t=0;for(let i=0;i<o;i++){s+=a*noise2(x,y);t+=a;a*=.5;x=x*2.03+11.3;y=y*2.03+5.7}return s/t};
export const ridge=(x,y,o=6)=>{let s=0,a=1,t=0,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(noise2(x,y))*1.7;n=n*n*w;w=cl(n*1.6);s+=a*n;t+=a;a*=.5;x=x*2.05+7.1;y=y*2.05+3.3}return s/t};

export function dt(data,N,srgb){const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
export function normalOf(H,N,k){const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*k,dy=(H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x])*k,l=1/Math.hypot(dx,dy,1),i=4*(y*N+x);d[i]=127.5-dx*l*127.5;d[i+1]=127.5-dy*l*127.5;d[i+2]=127.5+l*127.5;d[i+3]=255}return dt(d,N)}
export function grayTex(arrs,N){const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){for(let c=0;c<4;c++)d[4*i+c]=cl(arrs[c%arrs.length][i])*255}return dt(d,N)}
// fn(x,y,i) -> [h, r,g,b, rough] ; colours are sRGB 0..255. Returns clean + worn sets
export function pbr(N,clean,worn,k){const mk=f=>{const c=new Uint8Array(N*N*4),H=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,o=f(x,y,i);H[i]=o[0];c[4*i]=cl(o[1],0,255);c[4*i+1]=cl(o[2],0,255);c[4*i+2]=cl(o[3],0,255);c[4*i+3]=cl(o[4])*255}return[dt(c,N,true),normalOf(H,N,k)]};
 const[a,n]=mk(clean),[b,nb]=mk(worn);return{A:a,N:n,B:b,NB:nb}}
export const mc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
