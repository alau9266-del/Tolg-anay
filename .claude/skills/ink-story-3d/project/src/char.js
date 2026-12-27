// Ink characters: every frame is drawn from a pose, in metres (y up). Two layers: body, and front arms.
import {clamp,mix,ss} from './tex.js';
export const PPM=460,CW=1104,CH=1104,OX=CW/2,OY=CH-46; // 2.4 x 2.4 m
const INK='#1d1420',PI=Math.PI;
export const CAST={
 smith:{coat:'#4a3a45',coat2:'#2f2430',trim:'#c98a3c',glove:'#7a4a2c',boot:'#3a2620',hat:'hair',apron:1,face:'mous',w:1.08},
 kblue:{coat:'#2f62c4',coat2:'#1b3a86',trim:'#f0bd46',glove:'#23346e',boot:'#2b2740',hat:'crownB',cape:'#2450ae',face:'beardW',w:1.12,king:1},
 kred:{coat:'#c4283a',coat2:'#7d1228',trim:'#f0bd46',glove:'#6a1426',boot:'#3a1a26',hat:'crownR',cape:'#a81d33',face:'goat',w:1.0,king:1},
 gblue:{coat:'#3f78cf',coat2:'#254a94',trim:'#e9edf4',glove:'#54443a',boot:'#33291f',hat:'helmB',mail:1,face:'plain',w:.96},
 gred:{coat:'#cf3a3a',coat2:'#8a1d2a',trim:'#f3dcc0',glove:'#54443a',boot:'#33291f',hat:'helmR',mail:1,face:'freck',w:.9},
 cblue:{coat:'#34599a',coat2:'#1f3566',trim:'#d9b36a',glove:'#6b4a34',boot:'#4a3326',hat:'cap',face:'plain',w:.88,strap:1},
 cred:{coat:'#8f2a35',coat2:'#5c1824',trim:'#e2b878',glove:'#6b4a34',boot:'#4a3326',hat:'hood',face:'freck',w:.84,strap:1}};
const S=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>clamp(k>0?v+(255-v)*k:v*(1+k),0,255)|0;return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export function ik(sx,sy,tx,ty,a,b,side){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const m=(a+b)*.995;if(d>m){dx*=m/d;dy*=m/d;d=m;tx=sx+dx;ty=sy+dy}d=Math.max(d,.06);
 const c=(a*a+d*d-b*b)/(2*a*d),h=Math.sqrt(Math.max(0,1-c*c))*a;return{ex:sx+dx/d*a*c-dy/d*h*side,ey:sy+dy/d*a*c+dx/d*h*side,tx,ty}}
export const canv=(w=CW,h=CH)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export function drawChar(B,F,id,p){const C=CAST[id],g=B.getContext('2d'),f=F.getContext('2d');
 for(const x of[g,f]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,CW,CH);x.setTransform(PPM,0,0,-PPM,OX+(p.dx||0)*PPM,OY-(p.hop||0)*PPM);x.lineCap=x.lineJoin='round'}
 const LW=.021,bob=p.bob||0,lean=p.lean||0,look=p.look||0,sq=p.squash||0;const hx=.0+lean*1.0+look*.018,hy=1.40+bob-sq*.05,by=bob;
 const W=C.w,LX=y=>lean*clamp((y-.35)/.9);
 const st=(x,w=LW,c=INK)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke()};
 const path=(x,P,close=1)=>{x.beginPath();P.forEach((q,i)=>{if(!i)x.moveTo(q[0]+LX(q[1]),q[1]+by);else if(q.length===2)x.lineTo(q[0]+LX(q[1]),q[1]+by);else x.bezierCurveTo(q[0]+LX(q[1]),q[1]+by,q[2]+LX(q[3]),q[3]+by,q[4]+LX(q[5]),q[5]+by)});if(close)x.closePath()};
 const limb=(x,a,e,b,w,c)=>{for(const[k,s]of[[w+LW*2,INK],[w,c]]){x.beginPath();x.moveTo(...a);x.quadraticCurveTo(e[0],e[1],b[0],b[1]);x.strokeStyle=s;x.lineWidth=k;x.stroke()}
  x.beginPath();x.moveTo(a[0]-w*.18,a[1]);x.quadraticCurveTo(e[0]-w*.18,e[1]+w*.1,b[0]-w*.18,b[1]);x.strokeStyle='rgba(255,240,220,.20)';x.lineWidth=w*.28;x.stroke()};
 // ---- cape
 if(C.cape){const sw=p.cape||0;path(g,[[-.17*W,1.12],[-.36*W,.95,-.44*W,.55,-.43*W+sw,.20],[-.2+sw,.13,.2+sw,.13,.43*W+sw,.20],[.44*W,.55,.36*W,.95,.17*W,1.12]]);const q=g.createLinearGradient(-.45,0,.45,0);q.addColorStop(0,S(C.cape,-.05));q.addColorStop(.5,S(C.cape,-.55));q.addColorStop(1,S(C.cape,-.25));g.fillStyle=q;g.fill();st(g,LW*1.3);
  path(g,[[-.41*W+sw,.225],[-.2+sw,.16,.2+sw,.16,.41*W+sw,.225]],0);st(g,.03,C.trim);for(const s of[-1,1])for(const k of[.3,.36]){path(g,[[s*k*W,.72],[s*(k+.02)*W,.5,s*(k+.03)*W,.4,s*(k+.02)*W+sw,.27]],0);st(g,.008,S(C.cape,-.6))}}
 // ---- legs
 if(!p.sit)for(const i of[0,1]){const s=i?1:-1,ft=(p.feet&&p.feet[i])||[s*.12,0],hipx=s*.10+LX(.45);const hy=.47+by-sq*.05,ds=Math.hypot(ft[0]-hipx,ft[1]+.09-hy)*.5*1.0008,ll=p.dir?Math.max(.196,ds):ds;const k=ik(hipx,hy,ft[0],ft[1]+.09,ll,ll,p.dir?-p.dir:-s);limb(g,[hipx,.5+by],[k.ex,k.ey],[k.tx,k.ty],.055,C.mail?'#5c5f6b':S(C.coat2,-.35));
  const d=p.dir||s*.75,bx=k.tx,byy=k.ty-.09;g.save();g.translate(bx,byy);g.scale(d<0?-1:1,1);g.beginPath();g.moveTo(-.055,.15);g.lineTo(.055,.15);g.lineTo(.06,.085);g.bezierCurveTo(.12,.085,.165,.06,.165,.0);g.lineTo(-.065,0);g.closePath();const q=g.createLinearGradient(0,.15,0,0);q.addColorStop(0,S(C.boot,.18));q.addColorStop(1,S(C.boot,-.3));g.fillStyle=q;g.fill();st(g,LW);
  g.beginPath();g.moveTo(-.065,.018);g.lineTo(.165,.018);st(g,.012,S(C.boot,-.65));for(const y of[.075,.1,.125]){g.beginPath();g.moveTo(.0,y);g.lineTo(.05,y+.008);st(g,.009,S(C.boot,.5))}g.restore()}
 // ---- arms
 const arm=(i)=>{const s=i?1:-1,h=(i?p.R:p.L)||[s*.30,.62],fr=!!h[2],x=fr?f:g;const sx=s*.185*W+LX(1.05),sy=1.06+by;const wr=h[5]!==undefined;let vs=1,ux=0,uy=1;if(wr){ux=Math.cos(h[5]);uy=Math.sin(h[5]);vs=h[6]||((-uy*(h[0]-sx)+ux*(h[1]-sy))>=0?1:-1)}const vx=-uy*vs,vy=ux*vs,h0=h[0],h1=h[1],hx=h0-vx*.062,hy=h1-vy*.062;const k=ik(sx,sy,wr?hx:h0,wr?hy:h1,.29,.29,h[3]!==undefined?h[3]:(()=>{const dx=h[0]-sx,dy=h[1]-sy,l=Math.hypot(dx,dy)+1e-6;return clamp((-dy/l*s*.7-dx/l)*3,-1,1)})());
  limb(x,[sx,sy],[k.ex,k.ey],[k.tx,k.ty],.07,C.mail?'#7d818f':C.apron?'#d8c7ae':C.coat);
  if(C.mail){x.save();x.setLineDash([.006,.012]);x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo(k.ex,k.ey,k.tx,k.ty);x.strokeStyle='#454957';x.lineWidth=.05;x.stroke();x.restore()}
  const an=Math.atan2(k.ty-k.ey,k.tx-k.ex);
  if(wr){// a real grip: palm on one side of the shaft, four fingers folded over it, thumb pressed along it
   x.save();x.translate(k.tx,k.ty);x.save();x.rotate(an);x.beginPath();x.moveTo(-.085,-.052);x.lineTo(-.018,-.044);x.lineTo(-.018,.044);x.lineTo(-.085,.052);x.closePath();x.fillStyle=C.king?C.trim:S(C.glove,-.15);x.fill();st(x,LW*.8);x.restore();
   x.transform(ux,uy,vx,vy,0,0);const G=S(C.glove,.08);x.beginPath();x.moveTo(-.058,.030);x.bezierCurveTo(-.070,-.015,-.045,-.052,.0,-.052);x.bezierCurveTo(.045,-.052,.070,-.015,.058,.030);x.closePath();x.fillStyle=S(C.glove,-.04);x.fill();st(x,LW*.9);
   for(const[u,l]of[[-.045,.080],[-.0155,.090],[.0145,.092],[.0435,.084]]){for(const[w,s]of[[.036,INK],[.0225,G]]){x.beginPath();x.moveTo(u,.012);x.quadraticCurveTo(u+.002,.05,u,l);x.strokeStyle=s;x.lineWidth=w;x.stroke()}x.beginPath();x.arc(u,l-.004,.008,0,7);x.fillStyle=S(C.glove,.30);x.fill();x.beginPath();x.moveTo(u-.008,.045);x.lineTo(u+.008,.045);st(x,.005,S(C.glove,-.5))}
   for(const[w,s]of[[.040,INK],[.026,S(C.glove,.16)]]){x.beginPath();x.moveTo(.030,-.022);x.quadraticCurveTo(.075,-.005,.082,.045);x.strokeStyle=s;x.lineWidth=w;x.stroke()}
   x.restore();return}
  x.save();x.translate(k.tx,k.ty);x.rotate(an);
  x.beginPath();x.moveTo(-.075,-.05);x.lineTo(-.01,-.043);x.lineTo(-.01,.043);x.lineTo(-.075,.05);x.closePath();x.fillStyle=C.king?C.trim:S(C.glove,-.15);x.fill();st(x,LW*.8);
  const grip=h[4]!==undefined?h[4]:1;x.fillStyle=S(C.glove,.08);if(grip){x.beginPath();x.ellipse(.035,0,.062,.056,0,0,7);x.fill();st(x,LW*.9);for(const y of[-.027,-.004,.019]){x.beginPath();x.moveTo(.055,y);x.lineTo(.09,y+.003);st(x,.009,S(C.glove,-.6))}x.beginPath();x.ellipse(.02,.03,.032,.018,.5,0,7);x.fill();st(x,LW*.6)}
  else{for(const[a,l]of[[-.5,.095],[-.17,.115],[.15,.115],[.47,.1]]){x.beginPath();x.moveTo(.03,a*.05);x.lineTo(.03+Math.cos(a)*l,Math.sin(a)*l);st(x,.045);st(x,.024,S(C.glove,.08))}x.beginPath();x.moveTo(.0,.03);x.lineTo(.03,.085);st(x,.045);st(x,.024,S(C.glove,.08));x.beginPath();x.ellipse(.02,0,.05,.048,0,0,7);x.fill()}
  x.beginPath();x.ellipse(.03,.02,.03,.012,.2,0,7);x.fillStyle='rgba(255,235,210,.22)';x.fill();x.restore()};
 const L=p.L||[],R=p.R||[];if(!L[2]&&!p.lOver)arm(0);if(!R[2]&&!p.rOver)arm(1);
 // ---- torso
 const tw=.19*W,hw=.285*W,hem=C.king?.33:.40;const torso=()=>path(g,[[-tw*.75,1.15],[-tw*1.12,1.13,-tw*1.12,.95,-hw*.86,.7],[-hw*.95,.55,-hw,.45,-hw*1.02,hem],[-hw*.5,hem-.045,hw*.5,hem-.045,hw*1.02,hem],[hw,.45,hw*.95,.55,hw*.86,.7],[tw*1.12,.95,tw*1.12,1.13,tw*.75,1.15]]);
 torso();{const q=g.createLinearGradient(-hw,0,hw,0);q.addColorStop(0,S(C.coat,.10));q.addColorStop(.35,C.coat);q.addColorStop(1,C.coat2);g.fillStyle=q;g.fill()}
 g.save();torso();g.clip();
 {const q=g.createLinearGradient(0,1.15,0,hem);q.addColorStop(0,'rgba(20,8,30,.42)');q.addColorStop(.22,'rgba(20,8,30,0)');q.addColorStop(1,'rgba(20,8,30,.28)');g.fillStyle=q;g.fillRect(-.6,0,1.2,2)}
 for(const[x0,x1,a]of[[-.06,-.17,.5],[.05,.15,.6],[-.13,-.24,.4],[.13,.235,.5],[0,.02,.35]]){path(g,[[x0,.74],[x0,.6,x1*.9,.52,x1,hem-.05]],0);st(g,.010,`rgba(20,8,30,${a})`);path(g,[[x0+.012,.72],[x0+.012,.6,x1*.9+.012,.52,x1+.014,hem-.05]],0);st(g,.007,'rgba(255,255,255,.16)')}
 path(g,[[-hw*1.02,hem+.045],[-hw*.5,hem,hw*.5,hem,hw*1.02,hem+.045]],0);st(g,.028,C.trim);path(g,[[-hw*1.02,hem+.068],[-hw*.5,hem+.024,hw*.5,hem+.024,hw*1.02,hem+.068]],0);st(g,.007,INK);
 if(C.mail){// quartered tabard with a crest over mail
  g.fillStyle='#8b90a0';for(const s of[-1,1]){path(g,[[s*.6,1.3],[s*.125,1.2],[s*.15,.8],[s*.2,.2],[s*.6,.2]]);g.fill()}g.strokeStyle='#4a4e5e';g.lineWidth=.007;for(let y=.36;y<1.16;y+=.024)for(let x=-.32;x<.33;x+=.03){if(Math.abs(x)<.125+Math.max(0,.8-y)*.12)continue;const o=((y*1000/24|0)%2)*.015;g.beginPath();g.arc(x+o+LX(y),y+by,.013,.2,PI-.2);g.stroke()}
  for(const s of[-1,1]){path(g,[[s*.125,1.2],[s*.15,.8],[s*.2,.2]],0);st(g,.026,C.trim);st(g,.006,INK)}
  g.save();g.translate(LX(.9),.93+by);g.scale(1,1);if(id==='gblue'){g.beginPath();g.moveTo(-.075,.075);g.lineTo(.075,.075);g.bezierCurveTo(.075,-.03,.03,-.08,0,-.1);g.bezierCurveTo(-.03,-.08,-.075,-.03,-.075,.075);g.fillStyle=C.trim;g.fill();st(g,.013);g.beginPath();g.moveTo(0,.06);g.lineTo(0,-.075);g.moveTo(-.06,.025);g.lineTo(.06,.025);st(g,.02,C.coat2)}
  else{g.beginPath();g.moveTo(0,.095);g.lineTo(.04,.02);g.lineTo(.016,.02);g.lineTo(.016,-.09);g.lineTo(-.016,-.09);g.lineTo(-.016,.02);g.lineTo(-.04,.02);g.closePath();g.fillStyle=C.trim;g.fill();st(g,.012)}g.restore()}
 if(C.king){for(const x of[-.045,.045]){path(g,[[x,1.1],[x*1.4,.5],[x*1.7,.2]],0);st(g,.016,C.trim)}for(const y of[.98,.88,.6,.5]){g.beginPath();g.arc(LX(y),y+by,.014,0,7);g.fillStyle='#ffe08a';g.fill();st(g,.008)}
  for(const s of[-1,1]){path(g,[[s*.12,.56],[s*.21,.555],[s*.215,.47],[s*.17,.45],[s*.12,.47]]);g.fillStyle='rgba(20,8,30,.18)';g.fill();st(g,.009,C.trim)}}
 // belt
 const beltY=.72;path(g,[[-.4,beltY+.035],[-.1,beltY+.012,.1,beltY+.012,.4,beltY+.035],[.4,beltY-.03],[.1,beltY-.052,-.1,beltY-.052,-.4,beltY-.03]]);g.fillStyle=C.king?'#4a2a22':'#5a3826';g.fill();st(g,.011);path(g,[[-.4,beltY+.022],[-.1,beltY,.1,beltY,.4,beltY+.022]],0);st(g,.005,'rgba(255,220,170,.4)');
 g.restore();torso();st(g,LW*1.15);
 {const x=LX(.71),y=.70+by;g.beginPath();g.roundRect(x-.045,y-.04,.09,.08,.012);g.fillStyle='#e8b23e';g.fill();st(g,.013);g.beginPath();g.roundRect(x-.024,y-.021,.048,.042,.006);g.fillStyle='#4a2a22';g.fill();st(g,.009);g.beginPath();g.moveTo(x-.035,y+.03);g.lineTo(x+.02,y+.03);st(g,.007,'#fff1b8')}
 if(C.strap){// satchel, strap and buttons
  for(const y of[1.0,.9,.8]){g.beginPath();g.arc(LX(y)+.03,y+by,.012,0,7);g.fillStyle=C.trim;g.fill();st(g,.007)}
  path(g,[[-.14,1.12],[.25*W,.68]],0);st(g,.05);st(g,.03,'#8a5a34');path(g,[[-.14,1.12],[.25*W,.68]],0);st(g,.005,'#d8a870');g.save();g.translate(.20*W,.60+by);g.rotate(-.06);g.beginPath();g.roundRect(-.085,-.085,.17,.15,.02);g.fillStyle='#8a5a34';g.fill();st(g,LW*.9);g.beginPath();g.moveTo(-.085,.05);g.lineTo(.085,.05);g.quadraticCurveTo(.07,-.03,0,-.035);g.quadraticCurveTo(-.07,-.03,-.085,.05);g.fillStyle='#a8703f';g.fill();st(g,.012);g.beginPath();g.arc(0,-.02,.014,0,7);g.fillStyle='#f0bd46';g.fill();st(g,.008);g.restore()}
 if(C.apron){path(g,[[-.12,1.06],[.12,1.06],[.15,.85],[.235,.72],[.25,.5],[.255,.42],[.1,.375,-.1,.375,-.255,.42],[-.25,.5],[-.235,.72],[-.15,.85]]);const q=g.createLinearGradient(-.25,0,.25,0);q.addColorStop(0,'#b9713a');q.addColorStop(.5,'#9c5829');q.addColorStop(1,'#6f3a1e');g.fillStyle=q;g.fill();st(g,LW);
  g.save();g.setLineDash([.016,.013]);path(g,[[-.10,1.035],[.10,1.035],[.13,.85],[.212,.715],[.228,.5],[.232,.44],[.1,.4,-.1,.4,-.232,.44],[-.228,.5],[-.212,.715],[-.13,.85],[-.10,1.035]],0);st(g,.007,'#e6b27a');g.restore();
  path(g,[[-.085,.66],[.085,.66],[.09,.53],[.05,.49,-.05,.49,-.09,.53]]);g.fillStyle='rgba(60,25,10,.28)';g.fill();st(g,.011);path(g,[[-.085,.635],[.085,.635]],0);st(g,.006,'#e6b27a');path(g,[[-.235,.735],[-.1,.71,.1,.71,.235,.735]],0);st(g,.034);st(g,.018,'#5a3020');
  for(const s of[-1,1]){path(g,[[s*.10,1.05],[s*.125,1.14]],0);st(g,.05);st(g,.028,'#8a4a24');g.beginPath();g.arc(s*.10+LX(1.03),1.03+by,.017,0,7);g.fillStyle='#e8b23e';g.fill();st(g,.009)}
  for(const[x,y,r]of[[.12,.9,.03],[-.15,.55,.035],[.17,.5,.025]]){g.beginPath();g.ellipse(x+LX(y),y+by,r,r*.6,.4,0,7);g.fillStyle='rgba(35,15,10,.22)';g.fill()}}
 // ---- collar
 if(C.king){path(g,[[-.17*W,1.17],[-.25*W,1.12,-.24*W,1.02,-.17*W,.985],[-.06,.935,.06,.935,.17*W,.985],[.24*W,1.02,.25*W,1.12,.17*W,1.17]]);g.fillStyle='#f6f1e8';g.fill();st(g,LW);for(const[x,y]of[[-.16,1.07],[-.10,1.005],[-.03,1.045],[.045,.985],[.11,1.06],[.175,1.03],[-.2,1.02]]){g.beginPath();g.ellipse(x+LX(y),y+by,.009,.021,.2,0,7);g.fillStyle='#2a2028';g.fill()}
  g.beginPath();g.arc(LX(1),.975+by,.032,0,7);g.fillStyle=C.trim;g.fill();st(g,.012);g.beginPath();g.arc(LX(1),.975+by,.016,0,7);g.fillStyle=id==='kblue'?'#4fb4ff':'#ff4a5a';g.fill()}
 else{path(g,[[-.12,1.17],[-.15,1.12,-.1,1.08,0,1.075],[.1,1.08,.15,1.12,.12,1.17]]);g.fillStyle=C.mail?'#8b90a0':S(C.coat,-.2);g.fill();st(g,LW*.9)}
 if(p.lOver&&!L[2])arm(0);if(p.rOver&&!R[2])arm(1);
 // ---- head
 g.save();g.translate(hx,hy);g.rotate((p.tilt||0));const r=.285;const hs=1-sq*.12;g.scale(1+sq*.05,hs);
 if(C.hat==='hair'){g.beginPath();g.ellipse(0,.045,r+.035,r+.03,0,-.25,PI+.25);g.closePath();g.fillStyle='#33232c';g.fill();st(g,LW*1.2)}
 if(C.face==='beardW'||C.face==='goat'){g.beginPath();g.ellipse(0,-.02,r+.018,r+.02,0,0,7);g.fillStyle=C.face==='goat'?'#2c1f28':'#efe9df';g.fill();st(g,LW)}
 g.beginPath();g.ellipse(0,0,r,r*.985,0,0,7);{const q=g.createRadialGradient(-.09,.1,.03,0,0,r*1.12);q.addColorStop(0,'#fffdf7');q.addColorStop(.62,'#fbf4ea');q.addColorStop(.86,'#e6d8e2');q.addColorStop(1,'#bda9c6');g.fillStyle=q}g.fill();st(g,LW*1.25);
 const fx=look*.085,fy=-.035+(p.nod||0);
 // emotion colour: angry flush / frightened pallor, clipped to the face
 if(p.flush||p.pale){g.save();g.beginPath();g.ellipse(0,0,r-.008,r*.985-.008,0,0,7);g.clip();if(p.flush){const q=g.createLinearGradient(0,.28,0,-.28);q.addColorStop(0,`rgba(226,44,36,${.72*p.flush})`);q.addColorStop(.55,`rgba(236,84,60,${.42*p.flush})`);q.addColorStop(1,`rgba(240,120,90,${.12*p.flush})`);g.fillStyle=q;g.fillRect(-.4,-.4,.8,.8)}
  if(p.pale){const q=g.createLinearGradient(0,.28,0,-.2);q.addColorStop(0,`rgba(92,120,196,${.75*p.pale})`);q.addColorStop(.6,`rgba(130,160,215,${.34*p.pale})`);q.addColorStop(1,'rgba(150,180,220,0)');g.fillStyle=q;g.fillRect(-.4,-.4,.8,.8);for(const s of[-1,1])for(const k of[0,1,2]){g.beginPath();g.moveTo(fx+s*(.185+k*.022),fy+.03-k*.006);g.lineTo(fx+s*(.185+k*.022),fy-.05+k*.012);st(g,.007,`rgba(60,70,130,${.7*p.pale})`)}}g.restore()}
 // cheeks
 for(const s of[-1,1]){g.beginPath();g.ellipse(fx+s*.165,fy-.055,.042,.026,0,0,7);g.fillStyle=`rgba(236,110,110,${.18+.35*(p.blush||0)})`;g.fill()}
 if(C.face==='freck')for(const s of[-1,1])for(const[a,b]of[[0,0],[.03,.014],[.052,-.01]]){g.beginPath();g.arc(fx+s*(.13+a),fy-.045+b,.006,0,7);g.fillStyle='#b0705a';g.fill()}
 // eyes
 const op=clamp(p.open===undefined?1:p.open,0,1.35)*(1-(p.blink||0)),big=p.fear||0,gx=p.gx===undefined?look:p.gx,gy=p.gy||0;
 for(const s of[-1,1]){const ex=fx+s*.098,ey=fy+.03;const ew=.052+.016*big,eh=(.058+.018*big)*op;
  if(eh<.01){g.beginPath();g.moveTo(ex-.05,ey);g.quadraticCurveTo(ex,ey-.022,ex+.05,ey);st(g,.018)}
  else{g.save();g.beginPath();g.ellipse(ex,ey,ew,Math.max(eh,.012),0,0,7);g.fillStyle='#fff';g.fill();g.save();g.clip();const pr=mix(.034,.02,big);g.beginPath();g.arc(ex+gx*.022,ey+gy*.022,pr,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(ex+gx*.022-.010,ey+gy*.022+.012,pr*.36,0,7);g.fillStyle='#fff';g.fill();g.fillStyle='rgba(80,50,110,.22)';g.fillRect(ex-.1,ey+eh*.45,.2,.1);g.restore();g.beginPath();g.ellipse(ex,ey,ew,Math.max(eh,.012),0,0,7);st(g,.012);
   g.beginPath();g.ellipse(ex,ey,ew,Math.max(eh,.012),0,.35,PI-.35);st(g,.021);g.restore()}
  const br=p.brow||0,bu=p.browUp||0,b1=(p.browR||0)*(s>0?1:0);const y0=ey+.085+bu*.045+b1*.05;g.beginPath();g.moveTo(ex-s*.06,y0-br*.042);g.quadraticCurveTo(ex,y0+.02+Math.abs(br)*.004,ex+s*.068,y0+br*.034-.006);const bc=C.face==='beardW'?'#8b8188':INK;st(g,.034,INK);if(bc!==INK)st(g,.017,'#d9d1c8')}
 // nose
 g.beginPath();g.moveTo(fx+.004,fy+.0);g.quadraticCurveTo(fx+.03+look*.02,fy-.04,fx-.002,fy-.044);st(g,.011,'#6a4a5a');
 // mouth
 const my=fy-.115,sm=p.smile||0,mo=clamp(p.mouth||0),mw=(.06+.03*Math.abs(sm))*(p.mw||1);
 const mouth=()=>{if(p.oh>.1){g.beginPath();g.ellipse(fx,my-.012,.030+.012*p.oh,.022+.036*p.oh,0,0,7);g.fillStyle='#4a1626';g.fill();st(g,.015);g.beginPath();g.ellipse(fx,my-.012-.022*p.oh,.02,.016*p.oh,0,0,7);g.fillStyle='#e0626c';g.fill()}
  else if(p.grit){g.beginPath();g.roundRect(fx-.07,my-.026,.14,.05,.02);g.fillStyle='#fff';g.fill();st(g,.013);g.beginPath();g.moveTo(fx-.066,my+(p.chat||0)*.010);g.lineTo(fx+.066,my+(p.chat||0)*.010);for(const k of[-.042,-.014,.014,.042]){g.moveTo(fx+k,my-.024);g.lineTo(fx+k,my+.022)}st(g,.008)}
  else if(mo>.08){g.beginPath();const h=.018+.062*mo;g.moveTo(fx-mw*.85,my+.012);g.quadraticCurveTo(fx,my+.03,fx+mw*.85,my+.012);g.bezierCurveTo(fx+mw*.8,my-h*1.25,fx-mw*.8,my-h*1.25,fx-mw*.85,my+.012);g.fillStyle='#4a1626';g.fill();g.save();g.clip();g.beginPath();g.ellipse(fx,my-h*1.05,mw*.55,h*.55,0,0,7);g.fillStyle='#e0626c';g.fill();g.fillStyle='#fff';g.fillRect(fx-mw,my+.004,mw*2,.02);g.restore();g.beginPath();g.moveTo(fx-mw*.85,my+.012);g.quadraticCurveTo(fx,my+.03,fx+mw*.85,my+.012);g.bezierCurveTo(fx+mw*.8,my-h*1.25,fx-mw*.8,my-h*1.25,fx-mw*.85,my+.012);st(g,.015)}
  else{g.beginPath();g.moveTo(fx-mw,my+sm*.018);g.bezierCurveTo(fx-mw*.4,my-sm*.036,fx+mw*.4,my-sm*.036,fx+mw,my+sm*.018+(p.smirk||0)*.03);st(g,.018)}};
 if(C.face==='mous'){g.save();g.translate(0,-.028);mouth();g.restore();const wv=(p.mouth||0)*.012;for(const s of[-1,1]){g.beginPath();g.moveTo(fx,my+.052);g.bezierCurveTo(fx+s*.05,my+.078,fx+s*.11,my+.05+wv,fx+s*.135,my+.012+wv);g.bezierCurveTo(fx+s*.15,my-.004+wv,fx+s*.172,my+.004,fx+s*.176,my+.028+wv+sm*.012);g.bezierCurveTo(fx+s*.2,my-.03,fx+s*.14,my-.05+wv,fx+s*.09,my-.03);g.bezierCurveTo(fx+s*.05,my-.012,fx+s*.02,my+.002,fx,my+.012);g.closePath();g.fillStyle='#33232c';g.fill();st(g,.012);for(const k of[0,1]){g.beginPath();g.moveTo(fx+s*.02,my+.04-k*.014);g.quadraticCurveTo(fx+s*.08,my+.045-k*.02,fx+s*(.13+k*.01),my+.0-k*.008);st(g,.006,'#7a5a66')}}}
 else{if(C.face==='beardW'){g.beginPath();g.moveTo(-r*.93+fx*.3,-.05);g.bezierCurveTo(fx-.17,-.10,fx-.13,my+.045,fx,my+.05);g.bezierCurveTo(fx+.13,my+.045,fx+.17,-.10,r*.93+fx*.3,-.05);g.bezierCurveTo(.27,-.25,.12,-.36,0,-.385);g.bezierCurveTo(-.12,-.36,-.27,-.25,-r*.93+fx*.3,-.05);const q=g.createLinearGradient(-.2,0,.25,0);q.addColorStop(0,'#fffaf0');q.addColorStop(1,'#cfc4d2');g.fillStyle=q;g.fill();st(g,LW);for(const x of[-.16,-.09,-.02,.05,.12,.18]){g.beginPath();g.moveTo(x+fx*.3,-.17-Math.abs(x)*-.25);g.quadraticCurveTo(x*.95,-.24,x*.6,-.32+Math.abs(x)*.25);st(g,.007,'#9a8ea4')}
   mouth()}
  else if(C.face==='goat'){mouth();g.beginPath();g.moveTo(fx-.05,my-.045);g.quadraticCurveTo(fx,my-.03,fx+.05,my-.045);g.bezierCurveTo(fx+.05,my-.12,fx+.02,my-.2,fx-.01,my-.215);g.bezierCurveTo(fx-.03,my-.18,fx-.055,my-.12,fx-.05,my-.045);g.fillStyle='#2c1f28';g.fill();st(g,.012);for(const s of[-1,1]){g.beginPath();g.moveTo(fx+s*.006,my+.045);g.quadraticCurveTo(fx+s*.06,my+.062,fx+s*.105,my+.03);st(g,.022,'#2c1f28')}}
  else mouth()}
 if(p.sweat){for(const[x,y,o]of[[.2,.12,0],[-.22,.06,.45]]){const k=((p.sweat+o)%1);g.save();g.translate(x,y-k*.14);g.globalAlpha=1-k*.6;g.beginPath();g.moveTo(0,.035);g.bezierCurveTo(.022,.0,.02,-.022,0,-.022);g.bezierCurveTo(-.02,-.022,-.022,0,0,.035);g.fillStyle='#9fdcff';g.fill();st(g,.009);g.restore()}}
 g.save();g.translate(0,p.hatUp||0);hat(g,C.hat,r,look,st,LW,S,p);g.restore();
 // comic marks beside the head: ! ? anger, thinking dots, joy
 if(p.steam)for(const s of[-1,1])for(const o of[0,.5]){const k=((p.steam+o)%1),x=s*(.33+k*.17),y=.06+k*.15,q=.022+.038*k;g.save();g.globalAlpha=(1-k)*.95;g.beginPath();for(const[a,b,c]of[[0,0,1],[s*.8,.35,.8],[s*.1,.9,.75]])g.ellipse(x+a*q,y+b*q,q*c,q*c,0,0,7),g.closePath();st(g,.022);g.fillStyle='#fff';g.fill();g.restore()}
 if(p.mark&&p.mark[1]>.02){const[k,a0,sd=1]=p.mark,a=a0<1?1.15*Math.sin(a0*1.9):Math.sin(1.9)*1.15;g.save();if(C.hat==='cap'&&sd<0)g.translate(.03,.55);else g.translate(sd*.36,.33);g.scale(a,a);g.rotate(-sd*.16);
  if(k==='anger'){for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2);g.beginPath();g.moveTo(.018,.085);g.quadraticCurveTo(.022,.022,.085,.018);st(g,.046);st(g,.026,'#ff4030');g.restore()}}
  else if(k==='dots'){for(const i of[0,1,2]){const b=.02*Math.max(0,Math.sin((p.markT||0)*6-i*.9));g.beginPath();g.arc((i-1)*.075,b,.026,0,7);st(g,.022);g.fillStyle='#fff';g.fill()}}
  else if(k==='joy'){for(const i of[-1,0,1]){g.save();g.rotate(-i*.6-sd*.5);g.beginPath();g.moveTo(0,-.02);g.lineTo(0,.07);st(g,.046);st(g,.024,'#ffd24a');g.restore()}}
  else{g.scale(1,-1);g.font='900 .30px MO';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=.05;g.strokeStyle=INK;g.strokeText(k,0,0);g.fillStyle=k==='?'?'#7fd0ff':'#ffd24a';g.fillText(k,0,0)}g.restore()}
 g.restore();
 if(L[2])arm(0);if(R[2])arm(1)}
function hat(g,h,r,look,st,LW,S,p){const metal=(x0,x1,c)=>{const q=g.createLinearGradient(x0,0,x1,0);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q};
 if(h==='hair'){g.beginPath();g.moveTo(-r-.03,.04);g.bezierCurveTo(-r-.07,.24,-.2,.40,-.02,.37);g.bezierCurveTo(.05,.42,.24,.38,r+.01,.22);g.bezierCurveTo(r+.05,.15,r+.04,.08,r+.025,.03);g.bezierCurveTo(r-.02,.12,r-.05,.15,.15,.155);g.bezierCurveTo(.05,.20,-.02,.13,-.10,.18);g.bezierCurveTo(-.18,.2,-r+.03,.12,-r-.03,.04);const q=g.createLinearGradient(-.2,.4,.2,.05);q.addColorStop(0,'#5d4250');q.addColorStop(.5,'#3a2832');q.addColorStop(1,'#271a22');g.fillStyle=q;g.fill();st(g,LW*1.15);for(const[a,b,c,d]of[[-.2,.24,-.06,.30],[-.24,.17,-.1,.24],[.04,.33,.2,.26],[.08,.27,.22,.2]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2,Math.max(b,d)+.02,c,d);st(g,.009,'#86687a')}}
 else if(h==='crownB'||h==='crownR'){const R=h==='crownR',o=look*.02,y=.16;const P=[[-.255,y],[-.285,y+.235],[-.165,y+.13],[-.12,y+.27],[0+o,y+.15],[.12,y+.27],[.165,y+.13],[.285,y+.235],[.255,y]];
  // inside rim, velvet
  g.beginPath();g.ellipse(0,y+.05,.24,.16,0,0,PI);g.fillStyle=R?'#7d1228':'#1b3a86';g.fill();st(g,LW);
  g.beginPath();if(R){g.moveTo(...P[0]);for(let i=1;i<P.length;i++)g.lineTo(...P[i]);g.quadraticCurveTo(0,y-.07,-.255,y)}else{g.moveTo(-.255,y);g.lineTo(-.28,y+.2);for(const x of[-.2,-.075,.05,.175]){g.lineTo(x-.0,y+.2);g.lineTo(x,y+.13);g.lineTo(x+.045,y+.13);g.lineTo(x+.045,y+.2)}g.lineTo(.28,y+.2);g.lineTo(.255,y);g.quadraticCurveTo(0,y-.07,-.255,y)}g.closePath();g.fillStyle=metal(-.28,.28,['#b87a1c','#ffd968','#fff2b0','#f0b63c','#c98a24','#8a5514']);g.fill();st(g,LW*1.1);
  g.beginPath();g.moveTo(-.262,y+.045);g.quadraticCurveTo(0,y-.022,.262,y+.045);st(g,.009,'#8a5514');g.beginPath();g.moveTo(-.257,y+.022);g.quadraticCurveTo(0,y-.046,.257,y+.022);st(g,.008,'#fff2b0');
  if(R)for(const i of[1,3,5,7]){g.beginPath();g.arc(P[i][0],P[i][1]+.012,.02,0,7);g.fillStyle='#fff6d8';g.fill();st(g,.009)}
  for(const[x,s]of[[0+o*2,1],[-.15,.6],[.15,.6]]){g.save();g.translate(x,y+.062-Math.abs(x)*-.06-.012);g.scale(s,s);g.beginPath();g.moveTo(0,.055);g.lineTo(.04,0);g.lineTo(0,-.055);g.lineTo(-.04,0);g.closePath();g.fillStyle=R?'#e0243c':'#2f7df0';g.fill();st(g,.012);g.beginPath();g.moveTo(0,.045);g.lineTo(-.028,0);g.lineTo(0,.006);g.closePath();g.fillStyle='rgba(255,255,255,.55)';g.fill();g.restore()}}
 else if(h==='cap'){// peaked traveller's cap with a pheasant feather
  g.beginPath();g.moveTo(-r-.02,.03);g.bezierCurveTo(-r-.04,.12,-r+.02,.17,-r+.05,.16);g.lineTo(r-.05,.16);g.bezierCurveTo(r+.0,.12,r+.03,.08,r+.015,.03);g.bezierCurveTo(r-.03,.10,.12,.13,-.02,.125);g.bezierCurveTo(-.14,.13,-r+.03,.10,-r-.02,.03);g.closePath();g.fillStyle='#5a3a2c';g.fill();st(g,LW);
  g.save();g.scale(-1,1);const sw=p.plume||0;g.beginPath();g.moveTo(.13,.20);g.bezierCurveTo(.20,.36,.30+sw,.50,.43+sw,.55);g.bezierCurveTo(.42+sw,.42,.34+sw,.27,.19,.17);g.closePath();g.fillStyle='#e9c46a';g.fill();st(g,LW*.9);g.beginPath();g.moveTo(.15,.19);g.quadraticCurveTo(.26,.36,.41+sw,.53);st(g,.010,'#8a5a2a');for(const k of[.25,.45,.65,.85]){const x=mix(.15,.41+sw,k),y=mix(.19,.53,k*k*.4+k*.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+.04,y-.012);st(g,.007,'#a8752f')}g.restore();
  g.beginPath();g.moveTo(-r-.02,.17);g.bezierCurveTo(-r-.01,.33,-.13,.41,.01,.395);g.bezierCurveTo(.16,.385,r-.02,.30,r-.0,.17);g.closePath();{const q=metal(-r,r,['#3f74c8','#3463b4','#1f3c7c']);g.fillStyle=q}g.fill();st(g,LW*1.15);for(const[a,b,c,d]of[[-.18,.20,-.09,.35],[.03,.38,.10,.21]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2-.02,(b+d)/2,c,d);st(g,.009,'rgba(15,20,60,.55)')}
  g.beginPath();g.moveTo(-r-.07,.20);g.quadraticCurveTo(-.05,.27,.20,.175);g.quadraticCurveTo(.34,.12,.42,.10);g.quadraticCurveTo(.30,.075,.16,.10);g.quadraticCurveTo(-.08,.15,-r-.05,.115);g.quadraticCurveTo(-r-.10,.15,-r-.07,.20);g.closePath();g.fillStyle=metal(-r,r,['#5a8fdc','#4a7fd0','#2a4f9a']);g.fill();st(g,LW*1.1);g.beginPath();g.arc(.14,.165,.027,0,7);g.fillStyle='#f0bd46';g.fill();st(g,.010)}
 else if(h==='hood'){const sw=p.plume||0;// short hood: long tail tip, fur edge
  g.beginPath();g.moveTo(-r-.03,.06);g.bezierCurveTo(-r-.05,.30,-.16,.42,.02,.41);g.bezierCurveTo(.20,.42,.34+sw,.40,.42+sw,.22);g.bezierCurveTo(.45+sw,.14,.47+sw,.10,.44+sw,.02);g.bezierCurveTo(.38+sw,.10,.34,.14,r+.03,.10);g.lineTo(r+.03,.06);g.closePath();g.fillStyle=metal(-r,r+.1,['#b8434a','#93303a','#5e1a26']);g.fill();st(g,LW*1.15);for(const[a,b,c,d]of[[-.16,.17,-.02,.37],[.10,.20,.27,.36],[.24,.18,.37,.24]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2-.02,(b+d)/2+.02,c,d);st(g,.009,'rgba(60,5,20,.6)')}
  g.beginPath();g.moveTo(-r-.055,.045);for(let i=0;i<=9;i++){const a=i/9,x=-r-.03+a*(2*r+.06);g.quadraticCurveTo(x-.035,.185-(a-.5)*(a-.5)*.30,x,.155-(a-.5)*(a-.5)*.34)}g.lineTo(r+.05,.03);g.quadraticCurveTo(0,.135,-r-.055,.045);g.closePath();g.fillStyle=metal(-r,r,['#8e2434','#6d1626','#470c18']);g.fill();st(g,LW);g.save();g.setLineDash([.02,.016]);g.beginPath();g.moveTo(-r-.03,.075);g.quadraticCurveTo(0,.165,r+.03,.06);st(g,.008,'#e2b878');g.restore();g.beginPath();g.moveTo(.16,.20);g.lineTo(.205,.145);g.lineTo(.16,.09);g.lineTo(.115,.145);g.closePath();g.fillStyle='#e8b23e';g.fill();st(g,.012)}
 else{const R=h==='helmR',y=.10;// plume, dome, brim, nasal
  const sw=(p.plume||0);g.beginPath();g.moveTo(0,.33);g.bezierCurveTo(.02,.46,.16+sw,.50,.27+sw,.40);g.bezierCurveTo(.33+sw,.33,.31+sw,.26,.33+sw,.21);g.bezierCurveTo(.25+sw,.25,.22+sw,.33,.14,.345);g.bezierCurveTo(.08,.355,.04,.34,0,.33);g.closePath();g.fillStyle=R?'#d8283c':'#3a86e8';g.fill();st(g,LW);for(const k of[.0,.03,.06]){g.beginPath();g.moveTo(.04,.355+k*.8);g.bezierCurveTo(.12,.42+k*.5,.2+sw,.42,.29+sw,.28+k);st(g,.007,R?'#7d1228':'#1b3a86')}
  g.beginPath();g.moveTo(-r-.02,y);g.bezierCurveTo(-r-.02,.29,-.14,.355,0,.36);g.bezierCurveTo(.14,.355,r+.02,.29,r+.02,y);g.quadraticCurveTo(0,y+.045,-r-.02,y);g.closePath();g.fillStyle=metal(-r,r,['#6b7080','#c9d0dc','#f6f9ff','#a5acbb','#6d7284','#474b5a']);g.fill();st(g,LW*1.15);
  g.beginPath();g.moveTo(-.025,y+.02);g.lineTo(-.03,.355);g.lineTo(.03,.355);g.lineTo(.025,y+.02);g.closePath();g.fillStyle='#e0a93a';g.fill();st(g,.011);
  g.beginPath();g.moveTo(-r-.03,y+.035);g.quadraticCurveTo(0,y+.085,r+.03,y+.035);g.lineTo(r+.03,y-.02);g.quadraticCurveTo(0,y+.032,-r-.03,y-.02);g.closePath();g.fillStyle=metal(-r,r,['#8a5a18','#f6cc5e','#fff0b0','#dca438','#8a5514']);g.fill();st(g,LW);for(const x of[-.25,-.17,-.085,.085,.17,.25]){g.beginPath();g.arc(x,y+.034-x*x*.75+.0,.0095,0,7);g.fillStyle='#fff3c8';g.fill();st(g,.006)}
  for(const s of[-1,1]){g.beginPath();g.moveTo(s*(r+.012),y-.01);g.bezierCurveTo(s*(r+.02),-.1,s*(r-.02),-.17,s*(r-.06),-.2);g.bezierCurveTo(s*(r-.075),-.12,s*(r-.05),-.06,s*(r-.055),y-.035);g.closePath();g.fillStyle=metal(-r,r,['#9aa1b0','#d8deea','#8a90a0','#5a5f70']);g.fill();st(g,LW*.9)}}}
