// ================= subscribe call: SUBSHOT(t,D,env)=>Scene, same barn and same half-painted horse as MS.paint
// subscribe(t) is drawn by the caller; the strip y 1130-1340 stays free of face and hands
Object.assign(D,{point:(g,st)=>{g.beginPath();g.moveTo(0,0);g.lineTo(.13,0);st(.036)}});
const SUBSHOT=(t,D_,env)=>{const M0=MVP,U0=U,u=clamp(t/D_);U=u;uT.value=t+.75;
 // this phase puts his only blink at t = 0.95, in the pause after "subscribed?"
 const S=barnN(1,{zc:5.8,cx:.72,ca:-1.05,st:[-4.4,-1.2],r:[-.46,1.86],l:[-3.4,3.2,1]});al(S,{...NIGHT,kc:0xfff0de,rc:0xffe8cc,h:1.9},[0,1,0],[-.5,1,1.1]);lk(1.17,.14,.72,.14,0);
 MVP={t,D:D_,cam:(t,u)=>{const e=FL_(u);return{d:mix(1.12,1.01,e),at:[.5,.38],c:.12*e,yaw:mix(-3,.6,e)*DG}}};cams(1.46,.42,5.5,{f:4.0,b:.012});
 const ev=i=>env&&env.length?env[clamp(Math.floor(i),0,env.length-1)]||0:0,m=ev(t*30+.01),ms=(ev(t*30-1)+m+ev(t*30+1)+ev(t*30+2))/4; // smooth loudness for the body
 const k=t/D_,pt=EZ(.10,.26,k)*(1-EZ(.56,.68,k)),up=EZ(.60,.74,k),turn=EZ(0,.10,k),tap=-.03*Math.sin(clamp((k-.38)/.09)*PI);
 const paint=g=>{wet(.22,null)(g);const R=RNG(5);for(const y0 of[1.36,1.18,1.00])for(let y=y0-.095;y<y0+.095;y+=.0135){const l=.86*(.82+.24*R());g.fillRect(.24-l,y,l+.02,.0165)}};
 fitH(S,0,.25,.80,.10,ER,{c:'white',c2:'brown',mask:paint,bit:0,poll:[1.02,2.02+.015*Math.sin(t*2.1)],ear:.3*Math.max(0,Math.sin(t*3.1+1))**4,t,eye:{gx:-.55,gy:-.35,open:1-.95*Math.max(blink(t+1.0,2),PU(.62*D_,.07,t))}});
 const R0=[.30,.74],Rp=[.50,1.37+tap],Ru=[.45,1.50+.02*Math.sin(t*9)*up],R=[0,1].map(i=>mix(mix(R0[i],Rp[i],EZ(.10,.26,k)),Ru[i],up));
 const p={lg:.33,look:mix(-.35,.04,turn)+.06*Math.sin(t*2.6),gx:mix(-.5,0,turn)+.2*up,gy:-.45*pt,open:.86+.1*up,smile:1.1,smirk:-.8,mouth:m,browUp:.25+.35*ms+.25*up,browR:.35+.25*pt,nod:.016*Math.sin(t*9)*ms,tilt:mix(-.05,.05,up)+.02*Math.sin(t*3.2),lean:.03*pt-.04*up,hip:.02*Math.sin(t*2.4),shr:.05*pt-.05*up,hop:0,L:[-.38,1.36+.02*Math.sin(t*2.7)+.05*ms,1],R:[...R,1]};
 const a=fitM(S,0,'heroV',.455,1.13,.165,p),q=a.hand('L'),r=a.hand('R');
 const b=PI*.5+.10+.07*Math.sin(t*2.7),bs=1.15;ink(S,'brush',.56,.30,.30,.15,D.brush,[q[0]+.13*bs*Math.cos(b),q[1]+.13*bs*Math.sin(b),q[2]+.06],b,bs);
 const f=mix(-PI/2-.35,PI/2+.12,up);ink(S,'point',.19,.06,.03,.03,D.point,[r[0],r[1],r[2]+.01],f,a.s*Math.max(.001,EZ(.10,.20,k)));
 motes(S,110,0xffcf90,{w:1.7,h:2.9,a:1.1,s:.020});MVP=M0;U=U0;return S};
SUBSHOT.click=.42;
