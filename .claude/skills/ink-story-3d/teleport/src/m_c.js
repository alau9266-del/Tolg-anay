// shots of part c: mv[n]=(u,t,d)=>{...;return Scene}
const c_talk=(t,s=0)=>clamp(.42+.38*Math.sin(t*19+s)+.26*Math.sin(t*31.7+s*2),.04,1);
const c_n=(t,s)=>Math.sin(t*37+s*1.7)*.5+Math.sin(t*53.3+s*3.1)*.3+Math.sin(t*23.1+s*5.3)*.2; // smooth, pure function of t
const c_smoke=(t,src,col,op)=>{let i=0;for(const[x,y,z,s,o,v]of src)for(let j=0;j<2&&i<16;j++,i++){const q=((t*v+j*.5+i*.137)%1+1)%1;puff(E,i,x+.30*q*Math.sin(i*2.1)+.08*Math.sin(t*1.3+i),y+1.25*q,z+.10*Math.cos(i*1.7),s*(.45+.95*q),o*op*Math.sin(PI*Math.pow(q,.7)),col,i+t*.25*(i%2?1:-1))}};
const c13H=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ctex(256,256,x=>{x.translate(128,128);x.lineCap='round';x.strokeStyle='#fff4df';x.lineWidth=15;for(let k=0;k<10;k++){const a=k/10*TA+i*.3,r=k%2?112:92;x.beginPath();x.moveTo(62*Math.cos(a),62*Math.sin(a));x.lineTo(r*Math.cos(a),r*Math.sin(a));x.stroke()}}),transparent:true,depthWrite:false}));m.visible=false;E.add(m);return m});
// ---- 13 the machine breaks: alarm light, sparks, smoke, he bangs on the glass
mv[13]=(u,t,d)=>{const al_=.5+.5*Math.sin(t*TA*1.5-1.2),pu=al_*al_*(3-2*al_),brk=EZ(.75,.95,t),shk=(.030*Math.exp(-Math.pow((t-1.0)/.5,2))+.006)*(1-.5*u);
 mood(.07+.05*pu,.12+.04*pu);al(LE,REDL);const fl=t<1.0?1:.55+.45*Math.sign(Math.sin(t*41)+Math.sin(t*17.3)+.6);
 const ring=t<3.6?mix(3.0,2.42,EZ(.2,1.0,t))+.75*EZ(3.1,3.55,t)+.03*c_n(t,2)*brk:null;PE.set(0,ring,(.35+1.35*pu)*mix(1,fl,.35),0xff2a18);RL.intensity=3.5*pu;RL.position.set(-1.6,3.4,1.4);lk(.98,.66,1.14,.46);
 const K=[[0,[2.1,4.35,2.5],[.05,3.35,-1.5],44,.19],[.34,[2.35,3.0,2.75],[.05,2.55,-1.6],43,.10],[.68,[.95,1.75,2.55],[0,1.80,-1.72],41,-.05],[1,[-.85,1.45,1.75],[0,1.74,-1.72],40,-.10]].map(k=>[k[0],k[1].map((v,i)=>v+shk*c_n(t,i)),k[2].map((v,i)=>v+shk*.7*c_n(t,i+4)),k[3],k[4]]);path(u,K,.012);
 MO.g.position.set(-3.1,2.5,-3.6);MO.g.rotation.y=.42;MO.paint({smile:1},'e3');
 // acting: looks up at the bang, then hammers with both fists in turn, last beat palms flat on the glass
 const up=EZ(.5,.85,t),bg=EZ(1.45,1.75,t)*(1-EZ(3.75,4.05,t)),ph=t*TA*2.1,hL=Math.pow(Math.max(0,Math.sin(ph)),2),hR=Math.pow(Math.max(0,-Math.sin(ph)),2),pl=EZ(3.75,4.05,t);
 const p=LP({look:.15,gy:0,open:1,browUp:.2,L:[-.30,.70,1,undefined,0],R:[.30,.70,1,undefined,0]},{look:.25,gy:.85,gx:-.3,oh:1,browUp:1,brow:-.7,fear:.8,open:1.3,sweat:.3,L:[-.17,1.02,1,undefined,0],R:[.17,1.00,1,undefined,0]},up);
 const q=LP(p,{look:0,gx:0,gy:-.05,oh:.3,grit:1,browUp:1,brow:-.9,fear:.95,open:1.32,sweat:.4,L:[-.17,1.02,1,undefined,1],R:[.17,1.00,1,undefined,1]},EZ(1.35,1.7,t));
 q.L=[q.L[0]+.03*hL*bg-.02*pl,q.L[1]+.22*hL*bg+.12*pl,1,undefined,pl>.5||t<1.5?0:1];q.R=[q.R[0]-.03*hR*bg+.02*pl,q.R[1]+.22*hR*bg+.12*pl,1,undefined,pl>.5||t<1.5?0:1];q.lean=.045*(hR-hL)*bg;q.bob=-.025*(hL+hR)*bg-.018*Math.abs(Math.sin(t*5))*pl;q.tilt=.05*(hL-hR)*bg+.05*pl;if(t>1.4)q.mouth=.5+.5*Math.sin(ph*2);q.sweat=(t*.7)%1+.001;
 put(E,0,'tele',0,.31,-1.72,q,{lg:.12});{const T2=1/2.1,hit=i=>{const c=(.25+.5*i)*T2,a=((t-c)%T2+T2)%T2;return a/.17};[0,1].forEach(i=>{const h=hit(i),m=c13H[i],on=bg>.5&&h<1;m.visible=on;if(!on)return;const yw=Math.atan2(cam.position.x,cam.position.z+1.72),lx=(i?.15:-.15);m.position.set(lx*Math.cos(yw)+.22*Math.sin(yw),.31+1.25+.02,-1.72-lx*Math.sin(yw)+.22*Math.cos(yw));m.quaternion.copy(cam.quaternion);m.scale.setScalar(.26+.34*h);m.material.opacity=.95*(1-h*h)})}
 if(t>.70){const b=k=>.35+.65*Math.max(0,Math.sin(t*k+k));sparks(E,.62,2.75,-.42,Math.round(90*b(5.1)),3);sparks(E,-.86,2.45,-.62,Math.round(80*b(3.7)),8);sparks(E,.1,3.35,-.5,Math.round(60*b(6.3)),5)}
 c_smoke(t,[[1.05,3.1,-.5,1.1,.62,.42],[1.25,3.6,-.7,1.4,.55,.36],[-1.05,2.9,-.5,1.0,.60,.40],[-1.25,3.6,-.7,1.4,.52,.34],[.25,3.9,-.8,1.4,.5,.38]],0xb09aa4,1.35*EZ(.65,1.6,t));return E};
// ---- 14 door slides open, he walks out, sees himself waving from Mars
mv[14]=(u,t,d)=>{const op=.92*EZ(.05,1.0,t);mood(.55,.32);al(LE,DAYL);PE.set(op,null,.75,0xff6a40);lk(.86,.64,1.12,.38);
 path(u,[[0,[-.75,.80,2.3],[-.04,1.60,-1.72],41,-.06],[.36,[-1.45,1.35,3.7],[-.32,1.55,-.5],40,.02],[.68,[-1.25,1.85,4.9],[.02,1.92,0],42,.04],[1,[.45,1.50,6.0],[-.02,1.80,-.2],41,-.02]],.012);
 MO.g.position.set(.52,2.52,-.1);MO.g.rotation.y=-.16;MO.g.scale.setScalar(.76);const w=Math.sin(t*TA*1.55);MO.paint({look:-.1,smile:1.3,mouth:.6+.3*Math.sin(t*6),joy:1,browUp:.6,tilt:.05*w,bob:.012*Math.sin(t*6),L:[-.30,.66],R:[.46+.10*w,1.42-.02*w*w,1,undefined,0],lg:.1});CO.g.visible=false;
 const k=LN(.95,2.75,t),s=k*k*(3-2*k),x=-.62*ss(.04,.72,s),z=mix(-1.72,.50,s),y=.31*(1-EZ(-.62,-.22,z)),a=Math.min(EZ(.92,1.10,t),1-EZ(2.55,2.80,t)),dist=2.32*s,sh=EZ(2.75,3.05,t),re=EZ(3.35,3.7,t);
 let p=LP({look:0,gx:0,gy:-.1,browUp:.5,brow:-.5,fear:.3,open:1.1,smile:-.3,L:[-.30,.66],R:[.30,.66]},{look:.75,gx:.9,gy:.55,oh:.9,browUp:1,brow:-.5,fear:.6,open:1.32,pale:.35,L:[-.34,.70,0,undefined,0],R:[.36,.98,0,undefined,0]},sh);
 if(t<2.7){const lo=PU(1.55,.28,t)-PU(2.15,.25,t);p.look=(p.look||0)+.5*lo;p.gx=(p.gx||0)+.7*lo}
 p=walk(p,dist,-.10,a);p.lean=(p.lean||0)-.05*sh*(1-.5*re);p.squash=(p.squash||0);p.hop=.05*PU(2.92,.07,t);if(t>2.9&&t<4.3)p.mark=['!',BO(2.9,3.2,t)*(1-EZ(4.1,4.3,t)),-1];
 if(re>0)p=LP(p,{...p,R:[.30,1.12,1,undefined,0],gx:.8,look:.6},re);put(E,0,'tele',x,y,z,p);
 c_smoke(t,[[-.35,2.6,-1.0,.8,.20,.35],[.35,2.7,-1.0,.9,.17,.30],[0,.5,-.5,.9,.16*(1-EZ(1.2,3,t)),.45]],0xb8aab0,1);return E};
// ---- 15 the scientist walks over, "sorry about that", he backs away
mv[15]=(u,t,d)=>{mood(.5,.30);al(LE,DAYL);PE.set(.92,null,.75,0xff6a40);lk(.84,.66,1.10,.42);MO.g.visible=false;
 path(u,[[0,[-2.5,1.85,4.1],[.12,1.42,.5],42,.05],[.45,[-1.0,1.45,5.5],[.12,1.50,.6],43,.0],[1,[1.35,1.62,5.75],[.02,1.52,.7],43,-.03]],.012);
 const k=LN(-.35,1.95,t),s=k<.75?k*1.12:1-(1-k)*(1-k)*(1-.84)/.0625,xs=mix(3.05,.62,clamp(s,0,1)),a=1-EZ(1.72,2.0,t),tk=EZ(1.95,2.12,t)*(1-EZ(3.35,3.5,t)),ge=EZ(1.9,2.25,t)*(1-EZ(3.3,3.65,t));
 let e=LP({look:-.75,gx:-.5,smile:.7,browUp:.2,open:.9,L:[-.30,.66],R:[.30,.66]},{look:-.55,gx:-.6,smile:1,browUp:.7,brow:-.25,open:.85,L:[-.44,1.12,1,undefined,0],R:[.42,1.06,1,undefined,0]},ge);e=walk(e,3.05-xs,-1,a);
 e.mouth=tk*c_talk(t,1);e.tilt=(e.tilt||0)+.07*ge*Math.sin(t*3.2);e.nod=.05*ge*Math.sin(t*6.4);if(ge>.3)e.L=[e.L[0]-.03*Math.sin(t*5.2),e.L[1]+.04*Math.sin(t*6.1),1,undefined,0];
 // hero: turns to him, then three small steps back
 const b=EZ(2.05,3.35,t),ab=Math.min(EZ(2.05,2.25,t),1-EZ(3.12,3.36,t)),xh=-.42-.20*b,tn=EZ(.25,.6,t);
 let h=LP({look:.1,gx:.2,browUp:.7,brow:-.6,oh:.3,fear:.2,open:1.15,L:[-.30,.72],R:[.30,.72]},{look:.7,gx:.9,browUp:.8,brow:-.8,smile:-.7,fear:.3,open:1.18,pale:.3,L:[-.24,1.0,1,undefined,0],R:[.16,1.02,1,undefined,0]},tn);
 h=LP(h,{...h,fear:.75,grit:1,open:1.3,L:[-.20,1.10,1,undefined,0],R:[.30,1.18,1,undefined,0]},EZ(2.1,2.5,t));h=walk(h,.20*(1-b)+.1,1,ab*.6,.24);h.lean=-.05*tn-.05*ab;if(t>1)h.sweat=(t*.7)%1+.001;
 put(E,0,'tele',xh,0,.55,h);put(E,1,'e2',xs,0,.92,e,{lg:.14});return E};
// ---- 16 the red button. The reaching arm is a jointed ink limb in 3D: shoulder - elbow - wrist - drawn hand
const c16=(()=>{const m=new THREE.MeshStandardMaterial({color:0x1d1420,roughness:.6}),g=G3(),seg=()=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,20,1),m);o.castShadow=true;g.add(o);return o},bl=()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),m);o.castShadow=true;g.add(o);return o};
 const t=ctex(512,512,(x)=>{x.scale(1.25,1.25);x.lineCap=x.lineJoin='round';const I='#1d1420';x.translate(205,400);const L=(P,wd)=>{x.beginPath();x.moveTo(...P[0]);for(const q of P.slice(1))q.length===2?x.lineTo(...q):x.quadraticCurveTo(...q);x.lineWidth=wd;x.strokeStyle=I;x.stroke()};L([[50,-330],[62,-352]],50);x.beginPath();x.ellipse(40,-300,72,60,-.9,0,7);x.fillStyle=I;x.fill();L([[8,-280],[-8,-150],[-2,-34]],40);L([[62,-262],[70,-190],[36,-168]],36);L([[92,-290],[118,-222],[86,-190]],36);L([[-12,-318],[-62,-262],[-44,-214]],36);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=8;x.beginPath();x.moveTo(-10,-250);x.lineTo(-16,-120);x.stroke();x.beginPath();x.moveTo(20,-338);x.quadraticCurveTo(-16,-326,-14,-300);x.stroke()});
 const S_=.46/1024,w=409.6*S_,h=new THREE.Mesh(new THREE.PlaneGeometry(w,w).translate(0,w/2-9.6*S_-.004,0),new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:2,roughness:.6}));h.castShadow=true;h.scale.setScalar(1.18);g.add(h);E.add(g);
 const A=seg(),B=seg(),e=bl(),wr=bl(),sh=bl(),lay=(o,a,b,r0)=>{o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(r0,a.distanceTo(b),r0);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())};
 return{g,set(S,tip,roll,py,R=.019,L1=.32,L2=.30){g.visible=true;h.position.copy(tip);h.up.set(0,1,0);h.lookAt(cam.position.x,mix(tip.y,cam.position.y,.55),cam.position.z);h.rotateZ(roll);h.updateMatrixWorld(true);const W_=h.localToWorld(V(56*S_,345*S_,0)),D=W_.clone().sub(S),l=Math.min(D.length(),(L1+L2)*.999),n=D.clone().normalize();const al1=(L1*L1-L2*L2+l*l)/(2*l),hh=Math.sqrt(Math.max(0,L1*L1-al1*al1));
  const pole=cam.position.clone().sub(S).normalize().multiplyScalar(.65).add(V(0,py,0));pole.addScaledVector(n,-pole.dot(n)).normalize();const El=S.clone().addScaledVector(n,al1).addScaledVector(pole,hh);lay(A,S,El,R);lay(B,El,W_,R);e.position.copy(El);e.scale.setScalar(R);wr.position.copy(W_);wr.scale.setScalar(R);sh.position.copy(S);sh.scale.setScalar(R)}}})();c16.g.visible=false;
mv[16]=(u,t,d)=>{mood(.55,.34);al(LE,DAYL,[2,1,0],[-.55,1,.35]);PE.set(.92,null,.75,0xff6a40);lk(.80,.68,1.12,.46);MO.g.visible=false;CO.hd.position.y=0;CO.cv.rotation.x=mix(0,-1.25,BO(.35,1.05,t));CO.g.updateMatrixWorld(true);
 const q=(x,y,z)=>CO.g.localToWorld(V(x,y,z)),b=CO.hd.localToWorld(V(0,.11,0)),bk=(r,a,y)=>[b.x+r*Math.sin(a),b.y+y,b.z+r*Math.cos(a)],tr=y=>[b.x,b.y+y,b.z],f=q(1.0,1.50,-.05).toArray();
 path(u,[[0,bk(.95,-1.05,.42),tr(.03),40,.10],[.34,bk(2.25,-.72,.60),[mix(b.x,f[0],.56),mix(b.y,f[1],.62),mix(b.z,f[2],.56)],44,.02],[.64,bk(1.85,-.25,.50),[mix(b.x,f[0],.38),mix(b.y,f[1],.52),mix(b.z,f[2],.38)],44,-.03],[1,bk(.84,.18,.24),[b.x+.05,b.y+.10,b.z],41,-.07]],.012);
 const sp=q(1.08,0,-.05),yaw=Math.atan2(cam.position.x-sp.x,cam.position.z-sp.z),bob=.010*Math.sin(uT.value*2.6+1.7*2.6),re=EZ(.75,1.75,t),dn=EZ(1.75,2.75,t),tm=.0022*c_n(t,3)*dn;
 put(E,1,'e2',sp.x,0,sp.z,{look:-.25,gy:mix(-.5,-.85,re),gx:-.5,smile:mix(.5,1.0,re),brow:.1,browUp:.3*PU(2.6,.3,t),nod:-.03,lean:0,L:[-.30,.66,1],R:[.30,.66],lg:.18});ST.get(E)[0][1].L[1].m.visible=false;
 const ox=-.185*.98,S=V(sp.x+ox*Math.cos(yaw)+.012*Math.sin(yaw),1.06+.18+bob,sp.z-ox*Math.sin(yaw)+.012*Math.cos(yaw)),rs=q(.92,1.10,.20),hi=b.clone().add(V(0,.20,0)),lo=b.clone().add(V(0,.032+tm,0)),tip=rs.clone().lerp(hi,re).lerp(lo,dn);tip.y+=.05*Math.sin(PI*re);tip.x+=tm;
 c16.set(S,tip,mix(-1.0,-.50,re),mix(-.85,.62,EZ(1.15,2.15,t)));return E};
// ---- 17 terrified: dolly zoom along an arc, trembling, fast breath
mv[17]=(u,t,d)=>{mood(.05,.10);al(LE,DARK,[0,1,0],[-.3,1,.8]);const pu=.5+.5*Math.sin(t*TA*1.1);PE.set(.92,null,.7+.45*pu,0xff2a14);lk(1.02,.70,1.08,.50);MO.g.visible=false;CO.g.visible=false;
 const f0=mix(20,64,Math.pow(u,.8)*.75+soft(u)*.25),r=.80/Math.tan(f0*PI/360),a=mix(-.30,.30,u*.7+soft(u)*.3),P=[r*Math.sin(a),1.62+.12*Math.sin(u*2.6),r*Math.cos(a)],G=[.0,1.58,0];CAMO=[P,G,f0,mix(.06,-.06,u),r,.012];look(P,G,r,.012,f0);
 const br=Math.sin(t*TA*2.2),tr=.0045*c_n(t*1.3,1),h1=EZ(1.15,1.55,t),h2=EZ(2.25,2.6,t),h3=EZ(3.25,3.55,t),dart=clamp(Math.sin(t*7.3)*4,-1,1)*(1-h1);
 let p=LP({look:.0,gx:0,gy:0,fear:1,open:1.35,browUp:1,brow:-1,grit:1,pale:.75,L:[-.24,1.24,1,undefined,0],R:[.24,1.24,1,undefined,0]},{look:.22,gx:.3,gy:.7,fear:.7,oh:.6,open:1.2,browUp:1,brow:-.8,pale:.6,L:[-.22,.98,1,undefined,0],R:[.22,1.20,1,undefined,0]},h1);
 p=LP(p,{look:-.05,gx:0,gy:-.95,fear:.8,open:1.15,browUp:.9,brow:-1,smile:-.9,oh:.35,grit:0,pale:.7,nod:-.04,L:[-.17,1.02,1,undefined,0],R:[.17,1.02,1,undefined,0]},h2);p=LP(p,{look:0,gx:0,gy:.05,fear:1,oh:.5,open:1.38,browUp:1,brow:-1,pale:.8,L:[-.20,1.10,1,undefined,0],R:[.20,1.10,1,undefined,0]},h3);
 p.gx+=.6*dart;p.look+=.10*dart;p.bob=.011*br;p.squash=.010*br;p.lean=tr;p.tilt=2.2*tr;for(const h of['L','R']){p[h]=[...p[h]];p[h][0]+=.006*c_n(t,h==='L'?7:9);p[h][1]+=.006*c_n(t,h==='L'?8:11)+.010*br}p.sweat=(t*.75)%1+.001;
 put(E,0,'tele',tr*.6,0,0,p);RL.intensity=3+3*pu;RL.position.set(1.4,1.5,1.0);return E};
// ---- 18 the copies appear, the door closes, last look
mv[18]=(u,t,d)=>{mood(.12,.13);al(LE,DARK,[0,1,0],[-.3,1,.8]);PE.set(.92*(1-EZ(1.7,2.75,t)),null,.9);lk(.98,.70,1.10,.54);MO.g.visible=false;CO.g.visible=false;
 path(u,[[0,[-.55,1.55,4.0],[0,1.62,1.5],38,.05],[.42,[-1.25,2.35,5.7],[0,1.45,.5],41,.02],[.78,[.25,3.75,6.9],[0,1.18,-.3],44,-.02],[1,[1.15,4.25,7.1],[.0,1.12,-.4],45,-.03]],.008);
 const O=[[0,-1.75,.05],[.80,.2,.32],[-.78,.25,.58],[-1.42,-.55,.86],[1.44,-.6,1.10],[-.50,-.75,1.36],[.52,-.8,1.60]];
 O.forEach(([x,z,t0],i)=>{if(t<=t0)return;const k=EZ(t0,t0+.55,t);put(E,i+1,'tele',x,i?0:.31,z,{look:-x*.22+.06*Math.sin(t+i),smile:0,open:1,L:[-.30,.66],R:[.30,.66],bob:.006*Math.sin(t*2+i*1.3)},{gh:.80+.025*i,cut:k<1?mix(-.1,2.45,k):99,sg:1,sh:k>.5?1:0})});
 const l=PU(.62,.24,t),r=PU(1.15,.24,t),e=EZ(1.55,2.0,t);put(E,0,'tele',0,0,1.5,{look:.7*(l-r),gx:.9*(l-r),gy:mix(0,.35,e),browUp:.9,brow:-.8,smile:-.8,fear:mix(.5,.3,e),open:1.18,pale:.25,lean:.02*(l-r),L:[-.30,.70+.10*(l+r)],R:[.30,.70+.10*(l+r)]});return E};
// the arm of shot 16 lives in the shared scene: hidden at the start of every other shot (this part is the last one in the bundle)
for(const n of Object.keys(mv)){const f=mv[n];mv[n]=(...a)=>{c16.g.visible=c13H[0].visible=c13H[1].visible=false;return f(...a)}}
