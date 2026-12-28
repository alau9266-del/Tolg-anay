import {horseBones,chain,xray,SKD} from './skel.js';
// Ink horses, profile facing +x (o.flip turns them round, numbers stay readable). Metres, y up, origin on the ground under the saddle.
import {clamp,mix} from './tex.js';
import {canv} from './char.js';
export const HP=430,HW=4.0,HH_=3.0,HX0=1.85,HY0=.14;
const INK='#1d1218',PI=Math.PI,TA=PI*2,LW=.033;
const sh=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>clamp(k>0?v+(255-v)*k:v*(1+k),0,255)|0;return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const A=(c,a)=>c.replace('rgb(','rgba(').replace(')',`,${a})`);
const rn=s=>{let a=s*7919+13;return()=>{a=(a*16807)%2147483647;return a/2147483647}};
export const COAT={
 brown:{b:'#7a5136',m:'#352018',h:'#3a2c30',z:'#4c2b20',e:'#a8705a'},
 slow:{b:'#6c4a34',m:'#2f1d17',h:'#3d3136',z:'#452a20',e:'#8c5c48'},
 white:{b:'#f3efe9',m:'#d9d3d0',h:'#5a5560',z:'#d8c6c2',e:'#f0b8b0'},
 bay:{b:'#8c5a34',m:'#3a2016',h:'#3a2c30',z:'#5e3420',e:'#c98a62'},
 gold:{b:'#bc7434',m:'#e9b765',h:'#4a3a34',z:'#8a4a24',e:'#e8a878'},
 black:{b:'#37303a',m:'#1a151c',h:'#2a2428',z:'#241e26',e:'#6a5460'},
 leop:{b:'#bc7434',m:'#4a2614',h:'#4a3a34',z:'#8a4a24',e:'#e8a878',pat:'spots'},
 zebra:{b:'#f1ede7',m:'#241c22',h:'#3a3238',z:'#3a3036',e:'#e6b8ac',pat:'zebra'}};
// foot path: stance x from +S/2 to -S/2 on the ground, then swings forward
const foot=(u,S,H,D)=>{u=((u%1)+1)%1;if(u<D)return[S*(.5-u/D),0,0];const v=(u-D)/(1-D),e=v*v*(3-2*v);return[S*(-.5+e),H*Math.sin(PI*Math.pow(v,.85)),v]};
const ik=(s,t,a,b,side)=>{let dx=t[0]-s[0],dy=t[1]-s[1],d=Math.hypot(dx,dy);const M=(a+b)*.998;if(d>M){const k=(d-M)/d;s=[s[0]+dx*k*.0,s[1]+dy*k*.0];t=[s[0]+dx*M/d,s[1]+dy*M/d];dx=t[0]-s[0];dy=t[1]-s[1];d=M}const c=(a*a+d*d-b*b)/(2*a*d),h=Math.sqrt(Math.max(0,1-c*c))*a;return[[s[0]+dx/d*a*c-dy/d*h*side,s[1]+dy/d*a*c+dx/d*h*side],t]};
// tube round a bent centre line, soft joints
const spl=(g,P,go)=>{if(go)g.moveTo(...P[0]);for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}};
const sides=(C,w)=>{const L=[],R=[];for(let i=0;i<C.length;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/d,(b[0]-a[0])/d];L.push([C[i][0]+n[0]*w[i][0],C[i][1]+n[1]*w[i][0]]);R.push([C[i][0]-n[0]*w[i][1],C[i][1]-n[1]*w[i][1]])}return[L,R]};
const bez=(a,b,c,d,t)=>{const s=1-t;return[0,1].map(i=>s*s*s*a[i]+3*s*s*t*b[i]+3*s*t*t*c[i]+t*t*t*d[i])};
const SH={ // fast horse / slow horse with the hanging back
 fast:{W:[.40,1.52],B:[-.06,1.40],R:[-.50,1.50],T:[-.80,1.24],F:[-.44,.90],Y:[.04,.80],E:[.46,.86],C:[.73,1.13],poll:[1.02,2.02],ang:-.86,neck:1},
 slow:{W:[.42,1.40],B:[-.08,1.16],R:[-.52,1.41],T:[-.80,1.16],F:[-.44,.82],Y:[.02,.66],E:[.46,.76],C:[.73,1.02],poll:[1.06,1.40],ang:-1.25,neck:.86}};
export const HB=[canv(16,16),canv(16,16),canv(16,16)];
export function drawHorse(B,o){const k=B.width/(HW*HP),s=HP*k,set=x=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,B.width,B.height);const f=o.flip?-1:1;x.setTransform(s*f,0,0,-s,(o.flip?HW-HX0:HX0)*s,B.height-HY0*s);x.lineCap=x.lineJoin='round'};
 const g=B.getContext('2d');set(g);let r;
 if(o.c2){for(const c of HB)if(c.width!==B.width||c.height!==B.height){c.width=B.width;c.height=B.height}const[P,M]=HB,p=P.getContext('2d'),m=M.getContext('2d');r=paint(g,{...o,part:1});set(p);paint(p,{...o,c:o.c2,part:1});set(m);o.mask(m);m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-in';m.drawImage(P,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(M,0,0);g.restore();r=paint(g,{...o,part:2})}
 else r=paint(g,o);return r}
function paint(g,o){const C=COAT[o.c]||COAT.brown,Z=SH[o.type||'fast'],gt=o.gait||'stand',ph=o.ph||0,part=o.part||3,slow=o.type==='slow';
 const st=(w=LW,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const T=o.t||0,BN=horseBones(gt,ph,T),X=BN.X,bob=BN.y,pit=BN.pit;
 const W=X(Z.W),Bk=X(Z.B),Cr=X(Z.R),Rm=X(Z.T),Fl=X(Z.F),Be=X(Z.Y),El=X(Z.E),Ch=X(Z.C);
 const pl0=o.poll||Z.poll,ang=(o.ang===undefined?Z.ang:o.ang)+BN.head,P=BN.poll(pl0),d=[Math.cos(ang),Math.sin(ang)],n=[d[1],-d[0]];
 const q34=!!o.v34,Th=q34?[P[0]+d[0]*.20+n[0]*.14,P[1]+d[1]*.20+n[1]*.14]:[P[0]+d[0]*.06+n[0]*.175,P[1]+d[1]*.06+n[1]*.175];
 // ---------- colours: light on top, soft watercolour shade underneath
 const b=C.b,hi=sh(b,C===COAT.white||C.pat==='zebra'?.45:.13),lo=sh(b,C===COAT.white||C.pat==='zebra'?-.22:-.34);
 const inner=(p,a=1)=>{g.save();p();g.clip();for(const[w,al]of[[.20,.07],[.13,.08],[.075,.10]]){p();g.strokeStyle=C===COAT.white||C.pat==='zebra'?`rgba(96,84,120,${al*a})`:`rgba(24,8,12,${al*1.5*a})`;g.lineWidth=w;g.stroke()}g.restore()};
 const spots=(cx,cy,w,h,n,sd,r0,F)=>{const r=rn(sd);for(let i=0;i<n;i++){let x=cx+(r()-.5)*w,y=cy+(r()-.5)*h;if(F)[x,y]=F([x,y]);const q=r0*(.6+.7*r());g.beginPath();for(let j=0;j<=9;j++){const a=j/9*TA,k=q*(.8+.35*Math.sin(a*3+i));j?g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k*.85):g.moveTo(x+Math.cos(a)*k,y+Math.sin(a)*k*.85)}g.fillStyle='#4a2414';g.fill()}};
 const zs=(p0,p1,q0,q1,wd,bend=0)=>{const c=[(p0[0]+p1[0])/2+bend,(p0[1]+p1[1])/2];g.beginPath();g.moveTo(...p0);g.quadraticCurveTo(c[0]-wd*.5,c[1],p1[0],p1[1]);g.quadraticCurveTo(c[0]+wd*.6,c[1],p0[0]+wd*.7,p0[1]);g.fillStyle='#231a20';g.fill()};
 // ---------- legs
 const G={gallop:{S:1.02,H:.30,D:.30,o:[.02,.14,.52,.66]},walk:{S:.52,H:.13,D:.62,o:[0,.5,.25,.75]}}[gt];
 const leg=(i,far)=>{const hind=i<2,top=X(hind?[-.50,slow?.96:1.08]:[.47,slow?.90:1.02]);const f=G?foot(ph+G.o[i],G.S*(slow?.8:1),G.H,G.D):[0,0,0],sp=(o.feet&&o.feet[i])||[0,0];const base=hind?-.56+(far?.16:-.02):.50+(far?.13:-.03);
  if(!hind&&G)top[0]+=BN.sc*f[0]/G.S*2;const uu=G?(((ph+G.o[i])%1)+1)%1:1,load=G&&uu<G.D?Math.sin(PI*uu/G.D)*(gt==='gallop'?1:.55):0;const hx=base+f[0]+sp[0]+(gt==='gallop'?(hind?.05:-.02):0),hy=f[1]+sp[1],lift=clamp(hy/.12),fold=G?Math.sin(PI*clamp(f[2]||0))*(gt==='gallop'?1.25:.7):lift*.8;
  const L=hind?(slow?[.405,.405]:[.47,.46]):(slow?[.365,.375]:[.425,.435]),an=-fold*(hind?.75:1),co=[hx-Math.sin(-an)*.02,hy+.075],fe=[hx-.035-Math.sin(fold)*.10-.030*load,hy+.165+(1-Math.cos(fold))*.04-.045*load];
  const[kn,ft]=ik(top,fe,...L,hind?-1:1);if(Math.hypot(ft[0]-fe[0],ft[1]-fe[1])>.02){const e=[ft[0]-fe[0],ft[1]-fe[1]];fe[0]+=e[0];fe[1]+=e[1];co[0]+=e[0];co[1]+=e[1]}
  const c=[top,[mix(top[0],kn[0],.52)+(hind?.03:.0),mix(top[1],kn[1],.52)],kn,[mix(kn[0],fe[0],.5)+(hind?.008:0),mix(kn[1],fe[1],.5)],fe,co];
  const kb=slow?1.12:1,w=hind?[[.17,.25],[.115,.13],[.070*kb,.080*kb],[.050,.056],[.058*kb,.060*kb],[.066,.068]]:[[.13,.15],[.098,.102],[.074*kb,.070*kb],[.051,.051],[.058*kb,.058*kb],[.064,.066]];
  const[Lf,Rt]=sides(c,w),shp=()=>{g.beginPath();spl(g,Lf,1);g.lineTo(...Rt[5]);spl(g,[...Rt].reverse(),0);g.closePath()};
  if(part&1){shp();const q=g.createLinearGradient(0,top[1],0,0);const wt=C===COAT.white||C.pat==='zebra',fc=wt?'#c3b8c6':b;if(far){q.addColorStop(0,wt?sh(fc,-.08):sh(b,-.36));q.addColorStop(1,wt?sh(fc,-.18):sh(b,-.5))}else{const t1=sh(b,wt?-.10:-.17);q.addColorStop(0,A(t1,0));q.addColorStop(.11,A(t1,1));q.addColorStop(.5,sh(b,-.02));q.addColorStop(1,sh(b,wt?-.10:-.30))}g.fillStyle=q;g.fill();
   g.save();shp();g.clip();if(C.pat==='zebra')for(let i=0;i<(far?9:8);i++){const y=.16+i*.105;g.beginPath();g.moveTo(-1.2,y);g.quadraticCurveTo(hx,y+.05,1.4,y+.01);st(.036-.001*i,'#231a20')}if(C.pat==='spots')spots(hx,.5,.3,.7,9,i+3,.032);
   const sd=g.createLinearGradient(kn[0]-.09,0,kn[0]+.09,0);sd.addColorStop(0,'rgba(20,6,14,.26)');sd.addColorStop(.45,'rgba(20,6,14,0)');g.fillStyle=sd;g.fillRect(-2,0,4,far?1.2:top[1]-.5);g.restore();
   // hoof
   g.save();g.translate(co[0],co[1]);g.rotate(an);g.beginPath();g.moveTo(-.058,.012);g.lineTo(.060,.012);g.quadraticCurveTo(.092,-.03,.112,-.072);g.lineTo(-.070,-.075);g.quadraticCurveTo(-.066,-.03,-.058,.012);g.closePath();const hq=g.createLinearGradient(-.07,0,.1,0);hq.addColorStop(0,sh(C.h,-.35));hq.addColorStop(.6,sh(C.h,far?-.1:.14));hq.addColorStop(1,sh(C.h,-.1));g.fillStyle=hq;g.fill();st(LW*.95);g.restore();
   // outline: open at the top so the leg grows out of the body
   const cut=far?0:1,F=a=>a.slice(cut);g.beginPath();spl(g,F(Lf),1);st(LW);g.beginPath();spl(g,F(Rt),1);st(LW);g.beginPath();g.moveTo(...Lf[5]);g.quadraticCurveTo(co[0],co[1]+.018,...Rt[5]);st(LW*.9);
   g.beginPath();g.arc(kn[0]+(hind?-.01:.018),kn[1],.030,hind?1.7:-1.2,hind?4.2:1.2);st(LW*.42,'rgba(20,8,12,.6)')}
  return{fe,co,kn,top}};
 // ---------- tail
 let TL=null;const tail=()=>{const T0=[Rm[0]+.02,Rm[1]+.10],wv=Math.sin((o.t||0)*2.1+(gt==='gallop'?TA*ph:0)),fl=o.tail===undefined?(gt==='gallop'?1:0):o.tail,q=[[T0[0],T0[1]],[T0[0]-mix(.16,.26,fl),T0[1]+mix(.02,.10,fl)+.03*wv*fl],[T0[0]-mix(.24,.50,fl)+.03*wv,T0[1]-mix(.40,.02,fl)+.05*wv*fl],[T0[0]-mix(slow?.16:.20,.74,fl)+.05*wv,T0[1]-mix(slow?.86:.82,.22,fl)+.10*wv*fl]];
  const N=10,ce=chain([...Array(N+1)].map((_,i)=>bez(...q,i/N)),k=>gt==='gallop'?.34*k*Math.sin(TA*ph-3.2*k+.6):gt==='walk'?.20*k*Math.sin(TA*ph-2.2*k):.22*k*Math.sin(T*1.7-2.4*k)+.10*k*Math.sin(T*3.1-3*k)),w=i=>{const t=i/N;return .040+.105*Math.sin(PI*Math.min(1,t*.92+.08))*(slow?.72:1)},[l,r]=sides(ce,ce.map((_,i)=>[w(i),w(i)]));TL=ce;
  const E=ce[N],D=[E[0]-ce[N-1][0],E[1]-ce[N-1][1]],dl=Math.hypot(...D),u=[D[0]/dl,D[1]/dl],v=[-u[1],u[0]],tip=[];for(const[a,h]of[[.05,.02],[.045,.16],[.012,.05],[-.008,.20],[-.03,.05],[-.055,.12],[-.055,.0]])tip.push([E[0]+v[0]*a+u[0]*h,E[1]+v[1]*a+u[1]*h]);
  const p=()=>{g.beginPath();spl(g,l,1);for(const t of tip)g.lineTo(...t);spl(g,[r[N],...[...r].reverse().slice(1)],0);g.closePath()};p();const qd=g.createLinearGradient(T0[0]-.2,0,T0[0]+.1,0);qd.addColorStop(0,sh(C.m,.10));qd.addColorStop(1,sh(C.m,-.2));g.fillStyle=qd;g.fill();st(LW);for(const a of[-.55,-.2,.2,.55]){g.beginPath();const m=ce.map((c,i)=>[c[0]+(l[i][0]-c[0])*a,c[1]+(l[i][1]-c[1])*a]).slice(1,N);spl(g,m,1);st(LW*.40,sh(C.m,a<0?.30:-.5))}};
 // ---------- body with the neck: one outline
 const nl=Math.hypot(P[0]-W[0],P[1]-W[1]),nu=[-(P[1]-W[1])/nl,(P[0]-W[0])/nl],arch=o.arch===undefined?.075:o.arch,c1=[mix(W[0],P[0],.36)+nu[0]*arch*.6,mix(W[1],P[1],.36)+nu[1]*arch*.6],c2=[mix(W[0],P[0],.70)+nu[0]*arch*1.5,mix(W[1],P[1],.70)+nu[1]*arch*1.5];
 const tc=[mix(Th[0],Ch[0],.4)-nu[0]*-.02+nu[0]*.055,mix(Th[1],Ch[1],.4)+nu[1]*.055],td=[Ch[0]-.01,Ch[1]+Math.min(.22,Math.max(.05,(Th[1]-Ch[1])*.35))];
 const body=()=>{g.beginPath();g.moveTo(...Rm);g.bezierCurveTo(Rm[0]+.0,Rm[1]+.16,Cr[0]-.14,Cr[1]+.02,...Cr);g.bezierCurveTo(Cr[0]+.17,Cr[1]-.02,Bk[0]-.20,Bk[1],...Bk);g.bezierCurveTo(Bk[0]+.20,Bk[1],W[0]-.18,W[1]-.03,...W);g.bezierCurveTo(...c1,...c2,...P);g.lineTo(...Th);g.bezierCurveTo(...tc,...td,...Ch);g.bezierCurveTo(Ch[0]+.0,Ch[1]-.16,El[0]+.14,El[1]-.02,...El);g.bezierCurveTo(El[0]-.14,El[1]-.05,Be[0]+.2,Be[1]-.005,...Be);g.bezierCurveTo(Be[0]-.22,Be[1]+.005,Fl[0]+.16,Fl[1]-.02,...Fl);g.bezierCurveTo(Fl[0]-.16,Fl[1]-.0,Rm[0]+.02,Rm[1]-.28,...Rm);g.closePath()};
 let li=[];const R=part&1;
 li[1]=leg(1,1);li[3]=leg(3,1);if(R)tail();
 if(R){body();const q=g.createLinearGradient(0,Cr[1]+.05,0,Be[1]);q.addColorStop(0,hi);q.addColorStop(.42,b);q.addColorStop(1,lo);g.fillStyle=q;g.fill();
  g.save();body();g.clip();
  if(C.pat==='zebra'){for(let i=0;i<13;i++){const x=-.80+i*.115;const t=[x+.02,1.62],m=[x+(i<6?-.10+.03*i:.02)+.05,1.12],e=[x+(i<6?-.24+.05*i:.0)+.09,.66];g.beginPath();g.moveTo(...X(t));g.quadraticCurveTo(...X(m),...X(e));st(i%3?.052:.040,'#231a20')}for(let i=0;i<5;i++){g.beginPath();g.moveTo(...X([-1,1.30-i*.11]));g.quadraticCurveTo(...X([-.62,1.38-i*.10]),...X([-.38+i*.02,1.12-i*.09]));st(.040,'#231a20')}for(let i=1;i<9;i++){const a=bez(W,c1,c2,P,i/9),e=bez(Ch,td,tc,Th,i/9);g.beginPath();g.moveTo(a[0]+.02,a[1]+.03);g.quadraticCurveTo(mix(a[0],e[0],.5)-.05,mix(a[1],e[1],.5)-.03,...e);st(.046,'#231a20')}}
  if(C.pat==='spots')spots(0,1.18,1.6,.75,46,5,.052,X),spots(.75,1.6,.5,.7,14,9,.045,X);
  // light along the back, soft shade in the folds, a few hair strokes
  g.filter='none';for(const[x,y,rx,ry,c,a]of[[-.48,1.36,.26,.12,'255,226,196',.13],[.22,1.30,.24,.09,'255,226,196',.09],[.62,1.30,.12,.16,'255,226,196',.10],[-.02,.86,.5,.14,'20,4,14',.16]]){const q2=g.createRadialGradient(x,y+bob,.01,x,y+bob,rx);q2.addColorStop(0,`rgba(${c},${a})`);q2.addColorStop(1,`rgba(${c},0)`);g.save();g.translate(0,(y+bob)*(1-ry/rx));g.scale(1,ry/rx);g.fillStyle=q2;g.fillRect(-2,-9,4,20);g.restore()}
  const ln=(a,c,b,w=.36,al=.55)=>{g.beginPath();g.moveTo(...X(a));g.quadraticCurveTo(...X(c),...X(b));st(LW*w,`rgba(24,8,14,${al})`)};
  ln([.36,1.30],[.27,1.10],[.40,.92]);ln([.60,1.28],[.56,1.12],[.62,1.0],.3,.4);ln([-.36,1.16],[-.22,1.02],[-.34,.86],.4,.55);ln([-.60,1.42],[-.70,1.34],[-.71,1.22],.3,.35);
  if(slow){for(let i=0;i<5;i++)ln([-.16+i*.085,1.06-.015*i],[-.20+i*.085,.94],[-.14+i*.085,.80],.36,.42);ln([-.42,1.34],[-.34,1.26],[-.30,1.16],.4,.5);ln([.46,1.30],[.52,1.2],[.50,1.08],.36,.45)}
  const r=rn(4);for(let i=0;i<26;i++){const x=-.7+r()*1.35,y=.86+r()*.5;g.beginPath();g.moveTo(...X([x,y]));g.lineTo(...X([x-.035-.03*r(),y-.012]));st(.0055,`rgba(24,8,14,${.10+.14*r()})`)}
  g.restore();inner(body);body();st(LW*1.12)}
 li[0]=leg(0,0);li[2]=leg(2,0);
 // ---------- head
 const ear=(x,y,a,l,w,inn)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-w,-.03);g.bezierCurveTo(-w*1.15,l*.45,-w*.35,l*.8,0,l);g.bezierCurveTo(w*.7,l*.7,w*1.15,l*.35,w,-.03);g.closePath();g.fillStyle=inn?b:sh(b,-.25);g.fill();st(LW);if(inn){g.beginPath();g.moveTo(-w*.45,.02);g.bezierCurveTo(-w*.6,l*.4,-w*.1,l*.62,0,l*.78);g.bezierCurveTo(w*.4,l*.55,w*.55,l*.3,w*.45,.02);g.closePath();g.fillStyle=C.e;g.fill();st(LW*.35,'rgba(24,8,14,.6)')}g.restore()};
 const eye=(x,y,r0,e)=>{const op=e.open===undefined?1:e.open;if(op<.08){g.beginPath();g.arc(x,y+.012,r0*.85,PI+.35,TA-.35);st(LW*.8);for(const q of[-.6,0,.6]){g.beginPath();g.moveTo(x+Math.cos(-PI/2+q)*r0*.85,y+.012+Math.sin(-PI/2+q)*r0*.85);g.lineTo(x+Math.cos(-PI/2+q)*r0*1.25,y+.012+Math.sin(-PI/2+q)*r0*1.25);st(LW*.4)}return}
  g.beginPath();g.arc(x,y,r0,0,TA);g.fillStyle='#fff';g.fill();g.save();g.clip();const pr=r0*(e.fear?.34:.52);g.beginPath();g.arc(x+(e.gx||0)*r0*.42,y+(e.gy||0)*r0*.42,pr,0,TA);g.fillStyle=INK;g.fill();g.beginPath();g.arc(x+(e.gx||0)*r0*.42-pr*.3,y+(e.gy||0)*r0*.42+pr*.35,pr*.32,0,TA);g.fillStyle='#fff';g.fill();if(op<.95){g.beginPath();g.rect(x-r0*1.2,y+r0-(1-op)*2*r0,r0*2.4,r0*2.4);g.fillStyle=sh(b,-.12);g.fill();st(LW*.7)}g.restore();g.beginPath();g.arc(x,y,r0,0,TA);st(LW*.85)};
 const E=o.eye||{},bri=o.bridle||'#c98a3c',brow=o.brow;g.save();g.translate(...P);g.transform(d[0],d[1],-n[0],-n[1],0,0);// x along the face to the nose, y = forehead side
 const strap=(P_,w=.026,c=bri)=>{g.beginPath();spl(g,P_,1);st(w+LW*.75);st(w,c);g.beginPath();spl(g,P_.map(a=>[a[0]+.004,a[1]+.004]),1);st(w*.22,sh(c,.35))},ring=(x,y)=>{g.beginPath();g.arc(x,y,.026,0,TA);st(.030);st(.013,'#d9dce4')};
 const up=-(ang);// rotation that makes "up" upright for ears
 if(!q34){const ue=up+.0;if(R){ear(.05,.05,(o.ear||0)*.6+(slow?.35:.50),slow?.24:.24,.058,0)}
  const hd=()=>{g.beginPath();g.moveTo(-.03,-.05);g.bezierCurveTo(-.03,.05,.05,.095,.14,.090);g.bezierCurveTo(.26,.080,.36,.052,.47,.056);g.bezierCurveTo(.55,.056,.60,.02,.592,-.045);g.bezierCurveTo(.585,-.10,.53,-.13,.475,-.122);g.bezierCurveTo(.41,-.115,.34,-.12,.27,-.165);g.bezierCurveTo(.20,-.215,.08,-.225,.02,-.175);g.bezierCurveTo(-.02,-.14,-.03,-.10,-.03,-.05);g.closePath()};
  if(R){hd();const q=g.createLinearGradient(0,.10,.02,-.2);q.addColorStop(0,hi);q.addColorStop(.5,b);q.addColorStop(1,lo);g.fillStyle=q;g.fill();g.save();hd();g.clip();if(C.pat==='zebra')for(let i=0;i<9;i++){g.beginPath();g.moveTo(.02+i*.052,.12);g.quadraticCurveTo(.05+i*.05,-.02,.0+i*.054,-.22);st(.020,'#231a20')}if(C.pat==='spots')spots(.2,-.03,.4,.2,9,2,.022);const mq=g.createRadialGradient(.58,-.05,.02,.58,-.05,.20);mq.addColorStop(0,A(sh(C.z,0),.95));mq.addColorStop(.6,A(sh(C.z,0),.7));mq.addColorStop(1,A(sh(C.z,0),0));g.fillStyle=mq;g.fillRect(.3,-.3,.4,.5);if(o.blaze){g.beginPath();g.moveTo(.06,.10);g.quadraticCurveTo(.25,.06,.50,.06);st(.05,'#fbf4ea')}g.restore();inner(hd,.8);hd();st(LW*1.05);
   g.beginPath();g.moveTo(.09,-.19);g.bezierCurveTo(.18,-.19,.235,-.13,.225,-.07);st(LW*.38,'rgba(24,8,14,.55)');
   eye(.155,.005,.070,E);g.beginPath();g.moveTo(.085,.078);g.quadraticCurveTo(.15,.105+(E.fear?.03:0),.225,.070);st(LW*.7);
   g.beginPath();g.ellipse(.535,.004,.018,.024,.5,0,TA);g.fillStyle=INK;g.fill();const mo=o.mouth||0;
   if(o.teeth||mo>.05){g.beginPath();g.moveTo(.588,-.052);g.quadraticCurveTo(.52,-.050,.455,-.085);g.quadraticCurveTo(.50,-.105-.05*mo,.565,-.092-.05*mo);g.closePath();g.fillStyle='#fff';g.fill();st(LW*.6);for(const x of[.50,.53,.557]){g.beginPath();g.moveTo(x,-.058);g.lineTo(x-.002,-.094-.045*mo);st(LW*.3)}}else{g.beginPath();g.moveTo(.588,-.062);g.quadraticCurveTo(.52,-.060,.45,-.090);st(LW*.6)}}
  if(R)ear(.0,.0,(o.ear||0)*.6+(slow?.75:.62),slow?.27:.27,.068,1);
  if((part&2)&&o.halter!==0){strap([[.40,.058],[.395,-.03],[.385,-.118]]);strap([[-.005,.03],[.035,-.08],[.075,-.198]]);strap([[.055,-.125],[.20,-.105],[.39,-.075]]);if(brow)strap([[.03,.065],[.055,.0],[.052,-.085]],.040,brow);ring(.395,-.085);if(o.bit!==0)ring(.475,-.092)}
  if(R)bangs(0)}
 else{// three-quarter view: both eyes, wide forehead, broad muzzle
  const e0=(o.ear||0);if(R){ear(.0,.105,(slow?.55:1.05)+e0,.26,.070,1)}
  const hd=()=>{g.beginPath();g.moveTo(-.035,0);g.bezierCurveTo(-.03,.09,.03,.155,.12,.150);g.bezierCurveTo(.22,.145,.32,.100,.41,.110);g.bezierCurveTo(.52,.120,.62,.095,.625,.0);g.bezierCurveTo(.62,-.095,.52,-.135,.42,-.125);g.bezierCurveTo(.32,-.115,.24,-.165,.13,-.170);g.bezierCurveTo(.03,-.17,-.03,-.10,-.035,0);g.closePath()};
  if(R){hd();const q=g.createLinearGradient(0,.16,0,-.17);q.addColorStop(0,hi);q.addColorStop(.5,b);q.addColorStop(1,lo);g.fillStyle=q;g.fill();g.save();hd();g.clip();if(C.pat==='zebra')for(let i=0;i<8;i++){g.beginPath();g.moveTo(.0+i*.05,.18);g.quadraticCurveTo(.06+i*.05,0,.0+i*.05,-.2);st(.018,'#231a20')}if(C.pat==='spots')spots(.2,0,.4,.25,9,2,.022);const mq=g.createRadialGradient(.62,0,.02,.62,0,.22);mq.addColorStop(0,A(sh(C.z,0),.95));mq.addColorStop(.6,A(sh(C.z,0),.75));mq.addColorStop(1,A(sh(C.z,0),0));g.fillStyle=mq;g.fillRect(.3,-.3,.4,.6);if(o.blaze){g.beginPath();g.moveTo(.05,.0);g.lineTo(.46,.0);st(.055,'#fbf4ea')}g.restore();inner(hd,.8);hd();st(LW*1.05);
   eye(.165,.090,.066,{...E,gx:(E.gx||0),gy:(E.gy||0)});eye(.175,-.090,.068,E);for(const s of[1,-1]){g.beginPath();g.moveTo(.068,s*.145);g.quadraticCurveTo(.058-(E.fear?.02:0),s*.09,.082,s*.035);st(LW*.7);g.beginPath();g.ellipse(.515,s*.052,.020,.015,0,0,TA);g.fillStyle=INK;g.fill()}
   if(o.teeth){g.beginPath();g.moveTo(.575,.062);g.quadraticCurveTo(.555,0,.575,-.062);g.lineTo(.612,-.045);g.quadraticCurveTo(.63,0,.612,.045);g.closePath();g.fillStyle='#fff';g.fill();st(LW*.6);for(const y of[-.03,0,.03]){g.beginPath();g.moveTo(.568,y);g.lineTo(.62,y);st(LW*.3)}}else{g.beginPath();g.moveTo(.575,.07);g.quadraticCurveTo(.60,0,.575,-.07);st(LW*.6)}}
  if(R)ear(.0,-.105,(slow?2.6:2.05)-e0,.26,.070,1);
  if((part&2)&&o.halter!==0){strap([[.385,.108],[.405,0],[.395,-.122]]);strap([[.05,.148],[.22,.125],[.39,.105]]);strap([[.05,-.160],[.22,-.145],[.39,-.120]]);strap([[.035,.13],[.02,0],[.035,-.145]],brow?.040:.026,brow||bri);ring(.40,.118);ring(.40,-.128);}
  if(R)bangs(1)}
 function bangs(v){const n=slow?6:3,M=C.pat==='zebra'?'#2a2026':C.m;for(let i=0;i<n;i++){const y0=v?mix(.09,-.10,i/(n-1)):mix(.08,-.05,i/(n-1)),l=(slow?.23:.10)*(1-.25*Math.abs(i/(n-1)-.45)),sw=.02*Math.sin((o.t||0)*2.4+i);g.beginPath();g.moveTo(-.06,y0*.55+.02);g.bezierCurveTo(.02,y0+.045,l*.6,y0+.04+sw,l,y0+.004+sw*1.4);g.bezierCurveTo(l*.6,y0-.02,.02,y0-.02,-.06,y0*.55-.03);g.closePath();g.fillStyle=i%2?M:sh(M,.08);g.fill();st(LW*.62)}}
 g.restore();
 // ---------- mane locks down the crest
 if(R){const N=slow?9:10,wind=gt==='gallop'?1:0;for(let i=N;i>=0;i--){const t=mix(.06,.97,i/N),a=bez(W,c1,c2,P,t),wv=Math.sin((o.t||0)*2.6+i*.9+(wind?TA*ph:0)),l=(slow?.20:.24)*(.75+.35*Math.sin(i*2.3+1)),dn=[mix(-.10,-.24,wind)+.025*wv,-l*mix(1,.45,wind)+.03*wv*wind],w=.075;const tx=[P[0]-W[0],P[1]-W[1]],tl=Math.hypot(...tx),u=[tx[0]/tl,tx[1]/tl];const A0=[a[0]+u[0]*w+nu[0]*.022,a[1]+u[1]*w+nu[1]*.022],B0=[a[0]-u[0]*w*.8+nu[0]*.022,a[1]-u[1]*w*.8+nu[1]*.022],Tn=[a[0]+dn[0]-.02,a[1]+dn[1]];
   g.beginPath();g.moveTo(...A0);g.bezierCurveTo(A0[0]-.0+dn[0]*.2,A0[1]+dn[1]*.45,Tn[0]+.06,Tn[1]+.10,...Tn);g.bezierCurveTo(Tn[0]-.02,Tn[1]+.10,B0[0]-.03+dn[0]*.3,B0[1]+dn[1]*.35,...B0);g.quadraticCurveTo(a[0]+nu[0]*.05,a[1]+nu[1]*.05,...A0);g.closePath();const M=C.pat==='zebra'?(i%2?'#2a2026':'#efe9e2'):C.m;g.fillStyle=i%2?M:sh(M,.10);g.fill();st(LW*.72);g.beginPath();g.moveTo(a[0]+.01,a[1]);g.quadraticCurveTo(mix(a[0],Tn[0],.5)+.02,mix(a[1],Tn[1],.5),Tn[0]+.012,Tn[1]+.05);st(LW*.28,sh(M,.35))}}
 // ---------- tack
 const seat=X([-.03,slow?1.20:1.42]),no=(t,x,y,h,c,f=900)=>{g.save();g.translate(x,y);g.scale(o.flip?-1:1,-1);g.font=`${f} ${100}px MO`;g.scale(h/72,h/72);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='rgba(20,6,10,.55)';g.lineWidth=8;g.strokeText(t,0,4);g.fillStyle=c;g.fillText(t,0,4);g.restore()};
 if((part&2)&&o.cloth){const c=o.cloth,bx=slow?-.24:0,y=X([-.05,0])[1];
  {const a=X([.10,slow?1.2:1.43]),e=X([.16,slow?.70:.83]);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(a[0]+.09,mix(a[1],e[1],.5),...e);st(.065);st(.040,'#efe6da')}
  const q=[X([-.36,slow?1.27:1.455]),X([-.05,slow?1.15:1.395]),X([.25,slow?1.27:1.455]),X([.27,slow?1.00:1.16]),X([.02,slow?.88:1.05]),X([-.36,slow?.92:1.09])],cp=()=>{g.beginPath();g.moveTo(...q[0]);g.quadraticCurveTo(...q[1],...q[2]);g.quadraticCurveTo(q[2][0]+.05,mix(q[2][1],q[3][1],.5),...q[3]);g.quadraticCurveTo(q[4][0]+.1,q[4][1]-.0,...q[4]);g.quadraticCurveTo(mix(q[4][0],q[5][0],.5),q[4][1]-.015,...q[5]);g.quadraticCurveTo(q[5][0]-.02,mix(q[5][1],q[0][1],.5),...q[0]);g.closePath()};
  cp();const l=g.createLinearGradient(0,q[0][1],0,q[4][1]);l.addColorStop(0,sh(c.c,.10));l.addColorStop(.5,c.c);l.addColorStop(1,sh(c.c,-.30));g.fillStyle=l;g.fill();inner(cp,.7);cp();st(LW*1.05);if(c.n)no(c.n,...X([-.225,slow?1.05:1.215]),.17,c.nc||'#fff');
  // saddle and flap
  const s0=X([-.13,slow?1.265:1.47]),s1=X([0,slow?1.19:1.395]),s2=X([.21,slow?1.305:1.51]),s3=X([.19,slow?1.10:1.27]),s4=X([.05,slow?.98:1.13]),s5=X([-.02,slow?1.12:1.29]);g.beginPath();g.moveTo(...s0);g.quadraticCurveTo(s1[0]-.06,s1[1]-.01,...s1);g.quadraticCurveTo(s1[0]+.12,s1[1]+.01,...s2);g.quadraticCurveTo(s2[0]+.045,s2[1]-.09,...s3);g.quadraticCurveTo(s3[0]-.02,s4[1],...s4);g.quadraticCurveTo(s5[0]+.03,s5[1]-.08,...s5);g.quadraticCurveTo(s0[0]-.02,s0[1]-.10,...s0);g.closePath();const sq=g.createLinearGradient(0,s2[1],0,s4[1]);sq.addColorStop(0,'#6a4030');sq.addColorStop(1,'#34201c');g.fillStyle=sq;g.fill();st(LW);
  if(o.rider!==0){// the rider's near leg: white breeches, boot, stirrup
   const a=X([.045,slow?1.18:1.385]),kn=X([.13,slow?.99:1.17]),ft=X([.03,slow?.70:.83]);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(kn[0]+.05,kn[1],...ft);st(.036);
   g.save();g.translate(...ft);g.rotate(-.05);g.beginPath();g.roundRect(-.034,-.02,.068,.21,.02);g.fillStyle=o.boot||'#f4efe8';g.fill();st(LW*.85);g.beginPath();g.moveTo(-.034,.0);g.quadraticCurveTo(.06,.012,.095,-.03);g.lineTo(-.036,-.04);g.closePath();g.fillStyle=o.boot||'#f4efe8';g.fill();st(LW*.85);g.beginPath();g.moveTo(-.055,-.055);g.lineTo(.085,-.055);st(.028);st(.012,'#c9ccd4');g.restore()}}
 if((part&2)&&o.cloth&&o.breast!==0){const a=X([.27,slow?1.12:1.26]),e=X([.70,slow?.96:1.08]);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(mix(a[0],e[0],.5),e[1]-.05,...e);st(.034);st(.016,'#7a4a34')}
 if((part&2)&&o.rein){const h=o.rein,bt=q34?[P[0]+d[0]*.40+n[0]*.128,P[1]+d[1]*.40+n[1]*.128]:[P[0]+d[0]*.475+n[0]*.092,P[1]+d[1]*.475+n[1]*.092],hh=X(h);g.beginPath();g.moveTo(...bt);g.quadraticCurveTo(mix(bt[0],hh[0],.5),Math.min(bt[1],hh[1])-.07,...hh);st(.022);st(.009,'#8a5a3c')}
 if((part&2)&&o.print){// our own white hand print on the rump
  const c=X([-.60,slow?1.12:1.26]);g.save();g.translate(...c);g.rotate(o.flip?.25:-.12);g.scale(.92,.92);g.fillStyle='#fbf7f0';g.beginPath();g.ellipse(0,-.03,.058,.068,0,0,TA);g.fill();for(const[a,l,w]of[[.95,.115,.026],[.36,.155,.024],[.05,.172,.025],[-.26,.160,.023],[-.58,.130,.020]]){g.beginPath();g.moveTo(Math.sin(-a)*.03,-.0);g.lineTo(Math.sin(-a)*l,Math.cos(a)*l-.02);g.strokeStyle='#fbf7f0';g.lineWidth=w;g.stroke()}g.fillStyle=A(sh(C.b,0),.75);for(const[x,y,q]of[[.022,-.055,.011],[-.030,-.035,.008]]){g.beginPath();g.ellipse(x,y,q,q*.7,.5,0,TA);g.fill()}g.restore()}
 if((part&2)&&o.plate){const c=X([-.05,slow?1.06:1.20]);g.save();g.translate(...c);g.scale(o.flip?-1:1,-1);g.rotate(.06);g.beginPath();g.roundRect(-.34,-.105,.68,.21,.02);g.fillStyle='#c81e28';g.fill();st(LW);g.beginPath();g.roundRect(-.315,-.08,.63,.16,.012);st(.012,'#fff');g.scale(.001,.001);g.font='900 78px MO';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';const w=g.measureText(o.plate).width;g.scale(Math.min(1,560/w),1);g.fillText(o.plate,0,5);g.restore()}
 if(part&2&&SKD.a>0){const m=[(BN.nb[0]+P[0])/2+nu[0]*.05,(BN.nb[1]+P[1])/2+nu[1]*.05],tl=TL?[0,3,6,10].map(i=>TL[i]):[];xray(g,[...li.map(l=>[l.top,l.kn,l.fe,l.co]),[li[0].top,BN.jp],[li[2].top,BN.jc],[BN.jp,...tl],[BN.jp,BN.jc,BN.nb,m,P,[P[0]+d[0]*.55,P[1]+d[1]*.55]]])}
 return{seat,hold:o.rein?X(o.rein):null,gait:gt,ph,pitch:pit,feet:li,P,nose:[P[0]+d[0]*.55,P[1]+d[1]*.55],bob}}
