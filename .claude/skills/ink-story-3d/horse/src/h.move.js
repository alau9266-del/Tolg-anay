// ================= moving test shots: MS[k]=(t)=>Scene, t = seconds inside the shot
const GT={gallop:[1.02,.30,.50],walk:[.52,.62,1.12]},gspeed=(g,s,slow)=>GT[g][0]*(slow?.8:1)/GT[g][1]/GT[g][2]*s;
// mud / dust thrown up by every landing hoof
function hoofs(S,g,x,z,s,f,t,c,k=1){const[Sx,,T]=GT[g],o=g==='gallop'?[.02,.14,.52,.66]:[0,.5,.25,.75],L=[];for(let i=0;i<4;i++)for(let n=Math.floor(t/T+o[i]);n>t/T+o[i]-1.5;n--){const tk=(n-o[i])*T,a=(t-tk)/.75;if(a<0||a>1)continue;L.push([x(tk)+f*s*((i<2?-.56:.50)+Sx/2-.12)-f*.25*a,.07+.22*a,z+.10+i*.01,k*s*(.22+.75*Math.sqrt(a)),.50*Math.pow(1-a,1.6)])}while(L.length<7)L.push([0,-5,0,.01,0]);dust(S,L,c,1)}
const c7={c:'#d8231f',n:'7',nc:'#ffd23a'},HX=[EZ];
const MS={
 // he paints: the shoulder starts the stroke, elbow, wrist and brush follow; the horse breathes and shifts its weight
 paint:t=>{const S=barnN(1,{zc:5.8,cx:.72,ca:-1.05,st:[-4.4,-1.2],r:[-.46,1.86],l:[-3.4,3.2,1]});al(S,NIGHT,[0,1,0],[-.5,1,1.1]);lk(1.17,0.14,0.70,.14,0.000);cams(1.40,.40,5.8-.10*t,{f:4.5-.1*t,b:.012});
  const T=1.25,n=Math.floor(t/T),u=t/T-n,go=EZ(.06,.66,u),bk=EZ(.68,1,u),r=n%3,ry=[1.36,1.18,1.00],yy=mix(ry[r],ry[(n+1)%3],bk),sx=mix(-.02,-.60,go-bk),lift=Math.sin(PI*clamp((u-.66)/.34));
  const band=(g)=>{wet(.22,null)(g);const R=RNG(5);for(let j=0;j<=Math.min(n,2);j++){const e=j<n?1:go,x1=mix(.0,-.62,e);for(let y=ry[j]-.095;y<ry[j]+.095;y+=.0135){const l=(.24-x1)*(.82+.24*R());g.fillRect(.24-l,y,l+.02,.0165)}}};
  const h=fitH(S,0,.27,.82,.155,ER,{c:'white',c2:'brown',mask:band,bit:0,gx:0,ear:.25*Math.max(0,Math.sin(t*2.2))**6,eye:{gx:-.3,gy:-.2,open:1-.95*blink(t,2)}});
  const tx=h.x+(sx+.02)*h.s,ty=yy*h.s,hw=Math.sin(PI*2*u)*.03;
  const mm=(q)=>fitM(S,0,'heroV',.615,.86,.2,q);let p={lg:.33,look:-.45,gx:-.7,gy:-.25+.3*(1.2-yy),open:.72,smile:1.0,smirk:-1,browUp:.35,browR:.6,lean:-.05-.07*(go-bk),hip:.03-.05*(go-bk),nk:.05*(go-bk),shr:.06*(1.2-yy)-.05*(go-bk),L:[-.38,1.42,1],R:[.27,1.12,1,1,1]};
  const m0=mm(p),K=(m0.z+.2-CF.zc)/(h.z-CF.zc),bx=CF.x+(tx-CF.x)*K+.33,by=CF.yc+(ty-CF.yc)*K-.01;p.L=[(bx-m0.x)/m0.s,by/m0.s,1];const m=mm(p),q=m.hand('L');
  ink(S,'brush',.56,.30,.30,.15,D.brush,[q[0]-.12,q[1]+.02,q[2]+.20+.10*lift],PI+.04+(go-bk<1&&u<.68?-.16*Math.sin(PI*clamp(u/.66)):.22*lift),1.1);
  if(S.userData.bk)S.userData.bk[0].visible=true;else{const zz=CF.zc;CF.zc=5.8;const w=onG(.46,.965);CF.zc=zz;S.userData.bk=[bucket(S,w[0],w[1],.86)]}
  motes(S,150,0xffcf90,{w:1.7,h:2.9,a:1.2,s:.022});const st=(t)=>{const n=Math.floor(t/T),u=t/T-n,g=EZ(.06,.66,u),b=EZ(.68,1,u),r=n%3;return[CF.x+(h.x+(mix(-.02,-.60,g-b)+.02)*h.s-CF.x)*K,CF.yc+(mix(ry[r],ry[(n+1)%3],b)*h.s-CF.yc)*K,m0.z+.24]};drips(S,st,t,.21,k=>{const u=k/T%1;return u>.1&&u<.95});return S},
 // he leads the slow horse: his planted foot never slides, the rope follows both hands
 lead:t=>{const S=yard();al(S,YDAY,[0,1,3],[-.75,.62,.60]);lk(0.958,.40,0.662,.10,0.070);cams(1.58,.50,11.6,{x:.15+.10*t,f:8.9});
  const s=.98,v=gspeed('walk',s,1),z=2.6,x=-2.25+v*t,h=horse(S,0,x,z,{c:'slow',type:'slow',teeth:1,eye:{open:.55-.4*blink(t,3)},gait:'walk',ph:t/GT.walk[2],poll:[1.02,1.40],ang:-1.05},0,s);
  const ms=1.02,mx_=x+1.78,d=mx_/ms+9,S2=.80,w=walkB(d/S2+.15,1);const p=walk({look:.55,gx:.7,smile:1.2,open:.8,browUp:.3,blink:blink(t,1),wk:1,L:[-.40,.86+.02*w.swl,1],R:[.27+.10*w.swl,.60+.03*Math.abs(w.swl)],hip:w.hip,hipr:w.hipr,arc:w.arc,shr:w.shr,nk:w.nk},d,1,1,S2);
  const m=man(S,0,'heroV',mx_,z+.25,p,ms),q=m.hand('L'),nz=[h.x+(h.nose[0]-.06)*s,h.nose[1]*s-.02,z+.03];rope(S,q,nz);motes(S,110,0xffd9a0,{w:2.4,h:3,a:1,s:.020});kick(S,'walk',t=>-2.25+v*t,z,s,1,t,{n:9,vx:.5,vy:1.15,s:.022,c:[0xd8a040,0xe8c060,0xb07830]});
  return S},
 // gallop in the rain: stretch, carry, gather; the rider takes the shock with hips, spine, neck
 gallop:t=>{const S=rainT();al(S,RAINL,[0,1,0],[-.3,1,.7]);lk(0.82,.24,0.76,.10,.02);const s0=.93,v=gspeed('gallop',s0),xh=t=>8.2-v*t;cams(1.47+.02*Math.sin(t*5),.53,8.5,{f:8.5,x:xh(t)+.25*Math.sin(t*.9)-.35});
  const z=onG(.4,.755)[1],ph=t/GT.gallop[2],h=(TAPEOFF(S),horse)(S,0,xh(t),z,{c:'white',c2:'brown',mask:WSH(wash2(-.25,2.0,t),11),flip:1,gait:'gallop',ph,cloth:c7,brow:'#d8231f',rein:[.34,1.70]},0,s0);
  rider(S,0,'heroJ',h,{look:-.2,gx:-.3+.5*EZ(1.2,1.5,t),gy:-.6*EZ(1.2,1.5,t),fear:.8,grit:1,open:1.25,browUp:.8,brow:-.6,lean:-.12,L:[-.36,.92,1],R:[.18,.92,1]});hoofs(S,'gallop',xh,z,s0,-1,t,0x8a7a74);kick(S,'gallop',xh,z,s0,-1,t,{n:26,vx:2.4,vy:3.3,s:.050,c:[0x4a3428,0x5e4436,0x3a2820,0xb4c0d0]});rain(S);return S},
 // the slow winner walks in, the boy sways and cheers
 winner:t=>{const S=sunT();al(S,SUN,[0,1,0],[-.72,.58,.62]);lk(0.937,.32,0.699,.05,0.030);cams(1.6,.60,9.1,{f:9});S.userData.time('05:00');
  const s=.97,v=gspeed('walk',s,1),z=onG(.44,.86)[1],h=horse(S,0,-1.35+v*t,z,{c:'slow',type:'slow',v34:1,gait:'walk',ph:t/GT.walk[2]+.3,teeth:1,cloth:{c:'#1f57c4',n:'8'},brow:'#2a6ae0',rein:[.34,1.52],eye:{open:.6-.5*blink(t,2)}},0,s);
  const k=EZ(1.0,1.45,t),q=Math.sin(t*8.5)*k;rider(S,0,'boyW',h,{look:.1,joy:1,smile:1.3,mouth:.5+.3*Math.sin(t*8),browUp:.6,arc:.03*q,shr:.10*q,nk:-.08*Math.sin(t*8.5-.8)*k,R:[.36,.86,1],L:[.10,.84,1]});motes(S,70,0xfff4d0,{w:2.6,h:3.4,a:.30,s:.011});kick(S,'walk',t=>-1.35+v*t,z,s,1,t,{n:10,vx:.6,vy:1.3,s:.026,c:[0x5a3a28,0x7a5238,0x9ab8dc]});return S}};
const MO=[['paint',3.4],['lead',3.4],['gallop',3.0],['winner',3.2]],MLEN=MO.reduce((a,b)=>a+b[1],0);
window.MLEN=MLEN;window.FXO=FXO;window.fx=(v,p,f)=>{FXO.vol=v;FXO.part=p;FL.uFi.value=f};window.slide=()=>{const o={};for(const[g,sl]of[['gallop',0],['walk',0],['walk',1]]){const T=GT[g][2],v=gspeed(g,1,sl),c=canv(400,400);let mx=0,lp=null;for(let i=0;i<120;i++){const t=i/120*T,f=drawHorse(c,{c:'brown',type:sl?'slow':'fast',gait:g,ph:t/T,t}).feet.map(l=>[l.co[0]+v*t,l.co[1]]);if(lp)f.forEach((q,k)=>{if(q[1]<.0755&&lp[k][1]<.0755)mx=Math.max(mx,Math.abs(q[0]-lp[k][0]))});lp=f}o[g+sl]=+(mx*100).toFixed(2)}return o};window.mov=(T,q=.93,x=1)=>{let i=0;while(i<MO.length-1&&T>=MO[i][1]-1e-6){T-=MO[i][1];i++}U=T/MO[i][1];uT.value=T+i*10;SKD.a=x?1-EZ(1.05,1.45,T):0;resetP();CAMO=null;const S=MS[MO[i][0]](T);for(const[,s]of sceneOf)s.P.end();draw(S);og.clearRect(0,0,W,HH);og.drawImage(R.domElement,0,0,W,HH);U=null;SKD.a=0;return acc.toDataURL('image/jpeg',q).slice(23)};
