import {RNG,clamp,ss,mix,fbmTile,normalOf,grayTex,pbr,mc} from './tex.js';
export {RNG,clamp,ss,mix,fbm,ridge,noise2} from './tex.js';
export function makeTex(){const T={},N=1024;const n4=fbmTile(N,4,6,1),n8=fbmTile(N,8,6,2),n32=fbmTile(N,32,4,3),n3=fbmTile(N,3,7,5),n64=fbmTile(N,64,3,41);
 const cell=(ix,iy,s)=>{let h=Math.sin(ix*127.1+iy*311.7+s*74.7)*43758.5453;return h-Math.floor(h)};
 const crack=(i,w)=>{const a=Math.abs(n3[i]-.5);return(1-ss(0,w,a))*ss(.47,.56,n8[i])};
 const one=(f,k)=>{const o=pbr(N,f,()=>[0,0,0,0,0],k);return{A:o.A,N:o.N}};
 // running-bond masonry; palette per stone, chipped rounded edges, pits
 const bond=(cols,rows,pal,mort,o)=>one((x,y,i)=>{const wx=(n8[i]-.5)*(o.wob||8),wy=(n4[i]-.5)*(o.wob||8);const Y=(y+wy+N)%N,r=Math.floor(Y/N*rows),off=(r%2)*.5+(o.jit?cell(1,r,8)*.3:0);let u=((x+wx+N)%N)/N*cols+off;const ci=((Math.floor(u)%cols)+cols)%cols,fu=u-Math.floor(u),fv=Y/N*rows-r;
  const ex=Math.min(fu,1-fu)*N/cols,ey=Math.min(fv,1-fv)*N/rows;const rr=o.round||16;const cx=Math.max(rr-ex,0),cy=Math.max(rr-ey,0),dd=rr-Math.hypot(cx,cy)+(n32[i]-.5)*(o.chip||10);const e=ss(0,o.bev||9,dd-2);
  const q=cell(ci,r,1),q2=cell(ci,r,2);let c=mc(pal[0],pal[1],q);if(q2>.72)c=mc(c,pal[2],.75);if(q2<.2)c=mc(c,pal[3],.65);
  const pit=ss(.60,.72,n32[i]);const g=.80+(n32[i]-.5)*.55+(n8[i]-.5)*.5+(n64[i]-.5)*.22;c=c.map(v=>v*g*(1-pit*.3));const k=crack(i,.008)*.8;c=mc(c,[30,22,30],k);c=mc(mort,c,e);
  return[e*(1+q*.35)+n32[i]*.42+n8[i]*.5-pit*.25-k*.6,...c,mix(.97,o.ro||.82,e)]},o.k||3);
 T.wall=bond(4,6,[[150,132,140],[122,104,118],[178,158,156],[104,84,98]],[62,50,60],{wob:10,round:22,k:3.4});
 T.floor=bond(4,5,[[160,138,142],[128,108,124],[186,160,150],[112,92,108]],[58,46,56],{wob:12,round:26,jit:1,k:3.2,ro:.66});
 T.brick=bond(6,14,[[168,66,52],[138,48,44],[196,92,64],[104,38,40]],[92,72,72],{wob:4,round:7,bev:6,chip:6,k:2.8});
 T.castle=bond(5,9,[[176,160,150],[150,134,134],[196,182,166],[134,116,122]],[92,80,84],{wob:6,round:10,k:2.6});
 {const gr=fbmTile(N,32,4,31,.125);T.wood=one((x,y,i)=>{const p=Math.floor(x/N*4),q=cell(p,1,5),fx=(x/N*4)%1,e=ss(.0,.05,Math.min(fx,1-fx));const g=gr[(y*N+(x*2+p*211)%N)|0];const rg=.5+.5*Math.sin((g*18+x/N*12)*3);let c=mc([146,84,52],[92,48,36],rg*.7+(q-.5)*.5).map(v=>v*(.70+.6*g)*mix(.4,1,e));const k=ss(.6,.68,g)*ss(.45,.6,n4[i]);c=mc(c,[36,20,20],k*.8);return[e*1.2+rg*.3+g*.4-k*.7,...c,.72]},2.4)}
 T.metal=one((x,y,i)=>{const s=.9+(n8[i]-.5)*.22+(n32[i]-.5)*.08;return[n8[i]*2.0+n32[i]*.15,...[205,208,222].map(v=>v*s),.26+.25*n8[i]]},2.2);
 T.iron=one((x,y,i)=>{const s=.75+(n8[i]-.5)*.7+(n32[i]-.5)*.4;let c=[92,88,104].map(v=>v*s);c=mc(c,[128,74,50],ss(.58,.72,n4[i])*.35);return[n8[i]*2.4+n32[i]*.7,...c,.42+.35*n32[i]]},2.4);
 T.gold=one((x,y,i)=>{const s=.86+(n8[i]-.5)*.5;return[n8[i]*1.4+n32[i]*.3,...[238,180,78].map(v=>v*s),.24+.3*n32[i]]},1.4);
 T.blue=one((x,y,i)=>{const s=.85+(n8[i]-.5)*.5+(n32[i]-.5)*.35;let c=[38,74,168].map(v=>v*s);const k=crack(i,.006);c=mc(c,[150,150,170],k*.7);return[n32[i]*.7-k,...c,.42+.3*n32[i]]},1.6);
 T.rock=one((x,y,i)=>{const k=crack(i,.02);let c=mc([152,140,140],[116,104,112],n8[i]).map(v=>v*(.6+n4[i]*.55+(n32[i]-.5)*.6));return[n4[i]*2.4+n32[i]*.8-k*.6,...c,.9]},3);
 T.ground=one((x,y,i)=>{const s=.62+n64[i]*.5+(n8[i]-.5)*.5;let c=mc([92,140,66],[140,156,84],ss(.4,.64,n4[i])).map(v=>v*s*1.1);return[n64[i]*1.2+n8[i]*1.6,...c,.95]},2.4);
 T.coal=one((x,y,i)=>{const s=.4+n32[i]*.9;return[n32[i]*3,...[60,46,50].map(v=>v*s),.8]},3);
 T.conc=one((x,y,i)=>{const e=Math.min(x%512,512-x%512,y%512,512-y%512),j=1-ss(1.5,5,e),st=ss(.56,.70,n4[i]);const s=.84+(n8[i]-.5)*.35+(n64[i]-.5)*.16;let c=[150,146,146].map(v=>v*s);c=mc(c,[78,70,74],st*.5);c=mc(c,[52,46,52],j);const k=crack(i,.004)*.7;c=mc(c,[60,54,58],k);return[-j*1.6+n64[i]*.3-k*.5,...c,mix(.62,.32,st)]},1.8);
 T.plas=one((x,y,i)=>{const s=.92+(n8[i]-.5)*.14+(n64[i]-.5)*.08;return[n32[i]*.5+n64[i]*.4,...[186,176,158].map(v=>v*s),.9]},1.2);
 T.noise=grayTex([n4,n8,n32,n3],N);T.water=normalOf(fbmTile(N,6,5,61),N,9);return T}
