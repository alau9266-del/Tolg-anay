// ================= part b: shots 7-12
const wR=(o,p,h,dz=.22,yw)=>{const y=yw!==undefined?yw:Math.atan2(cam.position.x-o[0],cam.position.z-o[2]),c=Math.cos(y),s=Math.sin(y);return[o[0]+c*h[0]+s*dz,o[1]+h[1],o[2]-s*h[0]+c*dz]};
const scr=v=>{cam.updateMatrixWorld();cam.updateProjectionMatrix();const q=V(...v).project(cam);return[(q.x*.5+.5)*W,(.5-q.y*.5)*HH]};
// walking direction as the picture sees it (-1..1)
const wd=(o,v)=>{const y=Math.atan2(cam.position.x-o[0],cam.position.z-o[2]);return Math.cos(y)*v[0]-Math.sin(y)*v[1]};
const HD0=[[-.30,.66],[.30,.66]];
const clap=(t,s,k=1)=>{const q=Math.abs(Math.sin(t*9.5+s))*.13*k;return{L:[-.035-q,1.02+.03*Math.sin(t*3+s),1,undefined,0],R:[.035+q,1.04+.03*Math.sin(t*3+s),1,undefined,0]}};
// 7: the ring climbs and the body grows under it, feet first
mv[7]=(u,t,d)=>{al(LI,MARL,[0,1,0],[.5,1,.3]);lk(.80,.62,1.10,.38);
 path(u,[[0,[1.35,.62,2.35],[-.55,1.35,-2.0],44,.05],[.5,[-.15,1.05,1.55],[-.85,1.35,-1.95],44,.01],[1,[-1.75,1.98,1.35],[-.9,1.78,-1.92],40,-.02]]);
 const g=LN(.55,3.05,t),ry=mix(.36,2.42,g*g*(3-2*g)*.35+g*.65),done=t>3.02,op=EZ(3.08,3.3,t);PM.set(0,ry,1+.25*Math.sin(t*7)*(done?0:1));
 const cu=ry-.31;if(t>.5)put(MI,0,'tele',-.9,.31,-1.92,{look:0,open:op,blink:0,browUp:.6*op,gy:.15,smile:.25*op,L:[-.30,.66],R:[.30,.66]},{cut:done?99:cu,sg:1});
 // atoms rain into the edge that is being built
 const P0=ST.get(MI)[2],r=RNG(41),k=1-EZ(2.9,3.3,t);for(let i=0;i<230;i++){const a=r()*TA,q=.15+.75*r(),f=(r()+t*(.7+.5*r()))%1,w=f*f,x=Math.cos(a+f*1.6)*q*(1-w*.72),z=Math.sin(a+f*1.6)*q*.5*(1-w*.72),y=mix(ry+.25+1.1*r(),ry-.03,w);P0.put(-.9+x,Math.min(y,2.62),-1.80+z,.018+.026*r(),.35,1.5,2.0,k*Math.sin(PI*f)*.95)}
 return MI};
// 8: same face, same scar, same coffee
mv[8]=(u,t,d)=>{al(LI,MARL,[0,1,0],[.5,1,.3]);PM.set(.92,null,1);lk(.86,.60,1.10,.34);
 path(u,[[0,[-1.98,2.05,.62],[-.90,1.86,-1.35],38,-.03],[.42,[-1.18,1.82,1.02],[-.78,1.84,-1.35],38],[1,[.02,1.58,1.62],[-.64,1.94,-1.35],39,.02]]);
 const a=EZ(.95,1.35,t)*(1-EZ(1.95,2.3,t)),m=EZ(2.0,2.4,t),rub=a*.018*Math.sin(t*13);
 const o=[-.9,.31,-1.35],p=LP({look:.05-.25*EZ(.1,.5,t)*(1-EZ(.6,.95,t)),smile:.35,browUp:.2,open:1,gx:0,gy:0,L:HD0[0],R:HD0[1]},{look:.10,smile:.8,browUp:.4,gx:.55,gy:.75,tilt:-.06,L:HD0[0],R:HD0[1]},m);
 const h=[mix(.32,.255,a)+rub,mix(.66,1.235,a)+rub*.5];p.R=[h[0],h[1],a>.35?1:0,undefined,0];if(a>0){p.gx=mix(p.gx,.75,a);p.gy=mix(p.gy,-.55,a);p.tilt=(p.tilt||0)+.07*a;p.brow=-.2*a}
 if(t>3.0)p.joy=t<3.32?1:0;
 put(MI,0,'tele',...o,p);
 const b=t-2.05;if(b>0){const k=BO(0,.45,b),hd=scr(wR(o,0,[.30,2.02],0));const x=clamp(hd[0]+275,0,832),y=Math.max(250,hd[1]-250)+7*Math.sin(t*2.4),q=[[.30,.18,26],[.12,.02,15]];BU=()=>bubble(x,y,.92*k,q.map(([f,g,R],i)=>[mix(hd[0]+18,x-110,.30+f),mix(hd[1]-20,y+120,.30+f),R*BO(-.12+i*-.05,.2,b-.0)]))}
 return MI};
// 9: steps out, looks at the hands, cheers; the crew claps
mv[9]=(u,t,d)=>{al(LI,MARL,[0,1,0],[.5,1,.3]);PM.set(mix(.55,.92,EZ(0,.4,t)),null,1);lk(.78,.62,1.12,.30);
 path(u,[[0,[-2.0,.72,2.15],[-.75,1.52,-1.4],44,-.03],[.27,[-1.62,.98,3.45],[-.60,1.5,-.1],44,-.01],[.5,[-.75,1.35,4.25],[-.32,1.5,.2],43],[1,[1.15,2.1,6.35],[.22,1.50,-.3],42,.02]]);
 const w=t<1.25?EZ(-.35,1.25,t):1,A0=[-.9,-1.75],B0=[-.58,.55],f=(w-EZ(-.35,1.25,0))/(1-EZ(-.35,1.25,0)),x=mix(A0[0],B0[0],f),z=mix(A0[1],B0[1],f),dl=Math.hypot(B0[0]-A0[0],B0[1]-A0[1]),dist=f*dl;
 const rr=Math.hypot(x+.9,z+2.1),y=.31-.155*ss(1.22,1.44,rr)-.155*ss(1.52,1.76,rr);
 const o=[x,y,z],dr=wd(o,[(B0[0]-A0[0])/dl,(B0[1]-A0[1])/dl]),wk=1-EZ(.95,1.25,t);
 const hn=EZ(1.15,1.45,t)*(1-EZ(1.98,2.14,t)),ch=EZ(1.98,2.2,t),q=t*2;
 let p={look:.05,smile:.3+.9*ch,browUp:.3+.5*Math.max(hn,ch),gx:0,gy:-.85*hn,nod:-.035*hn,L:HD0[0],R:HD0[1]};
 if(hn>0||ch>0){const L0=[-.17,1.00],R0=[.17,1.00],up=t>2.6?.05*Math.sin((t-2.6)*11):0;const cx=(i)=>{const s=i?1:-1;return[mix(mix(s*.30,s*(.17+.02*Math.sin(t*9)),hn),s*.42,ch),mix(mix(.66,1.0,hn),1.36+up,ch),(hn>.35||ch>.05)?1:0,undefined,0]};p.L=cx(0);p.R=cx(1)}
 if(t>2.0)p.mouth=t<2.62?[.9,.35,.95,.5][Math.floor((t-2)*6.4)%4]*(.75+.25*Math.sin(t*30)):.55+.25*Math.sin(t*9);
 if(t>2.75){p.joy=t<4.0?1:0;p.hop=t<3.9?.10*Math.abs(Math.sin((t-2.75)*5.46)):0;p.mark=['joy',BO(2.7,3.0,t)]}
 if(t>=3.9){const k=EZ(3.9,4.2,t);p=LP(p,{...p,joy:0,mouth:.0,smile:1,look:.35,browUp:.3,L:[-.30,.70,0],R:[.10,1.0,1,undefined,0]},k);p.nod=.02*Math.sin(t*9)*k}
 if(wk>0)p=walk(p,dist,clamp(dr,-.2,.2),wk,.74);
 put(MI,0,'tele',...o,p);
 const cl=EZ(2.35,2.65,t),pre=(s,L)=>({L:[-.34,.95,1,undefined,0],R:[.34,.95,1,undefined,0]});
 const crew=(i,id,X,Z,s)=>{const c=clap(t,s),e=pre(),j=Math.max(0,Math.sin(t*5.2+s))*.035*cl;put(MI,i,id,X,0,Z,{look:-.6+.12*Math.sin(t*1.3+s),browUp:.5+.35*(1-cl),oh:cl<.5?.45:0,smile:1.2*cl,mouth:cl>.5?.35+.25*Math.abs(Math.sin(t*6+s)):0,hop:j,L:c.L.map((v,k)=>k<2?mix(e.L[k],v,cl):v),R:c.R.map((v,k)=>k<2?mix(e.R[k],v,cl):v)},{lg:.14})};
 crew(1,'e3',.46,.10,0);crew(2,'curl',1.20,-.10,1.3);return MI};
// 10: work on Mars. the rover's wheels get their own axles
const RW6=(()=>{const ch=RV.children.slice(),out=[];let k=4;for(const x of[-.72,0,.72])for(const z of[-.62,.62]){const g=G3();g.position.set(x,.30,z);for(const m of ch.slice(k,k+3)){m.geometry.translate(-x,-.30,-z);RV.remove(m);g.add(m)}k+=4;RV.add(g);out.push(g)}return out})();
const DST=Array.from({length:36},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smT,transparent:true,depthWrite:false,opacity:0,color:0xd49468}));m.visible=false;m.renderOrder=7;MX.add(m);return m});
const rvAt=s=>{const a=-.42,dx=Math.cos(a),dz=-Math.sin(a);return[.05+dx*s,-3.0+dz*s,dx,dz,a]};
mv[10]=(u,t,d)=>{al(LM,MARL,[0,0,-2],[.75,.8,.55]);marsSky();lk(.74,.62,1.10,.30);
 path(u,[[0,[2.45,marsH(2.45,.5)+.42,.5],[.0,.80,-1.9],46,.03],[.30,[1.62,.98,3.6],[-.16,1.12,-1.0],46],[1,[-.95,1.95,5.8],[.20,1.42,-1.4],42,-.02]]);
 const s=-.55+t*.60,[x,z,dx,dz,a]=rvAt(s),hf=marsH(x+dx*.7,z+dz*.7),hb=marsH(x-dx*.7,z-dz*.7),sx=-dz,sz=dx,hl=marsH(x+sx*.6,z+sz*.6),hr=marsH(x-sx*.6,z-sz*.6);RV.position.set(x,(hf+hb+hl+hr)/4-.02+.008*Math.sin(t*17),z);RV.rotation.set(0,0,0);RV.rotation.order='YZX';RV.rotation.y=a;RV.rotation.z=Math.atan2(hf-hb,1.4)+.008*Math.sin(t*13);RV.rotation.x=Math.atan2(hr-hl,1.2)*(sz>0?-1:1)*-1;for(const w of RW6)w.rotation.z=-s/.305;
 const r=RNG(6);DST.forEach((m,i)=>{const q0=r(),sd=i%2?.62:-.62,wx=[-.72,0,.72][i%3],f=(q0+t*.9)%1,s0=s-f/.9*.62;const[X,Z]=rvAt(s0),px=X+dx*(wx-.42)+sx*sd,pz=Z+dz*(wx-.42)+sz*sd;m.visible=true;m.position.set(px-dx*f*.35+(r()-.5)*.2,marsH(px,pz)+.04+f*(.20+.2*r()),pz+(r()-.5)*.2);m.scale.setScalar(.22+.75*f);m.material.opacity=.42*Math.sin(PI*Math.min(1,f*1.02))*(1-f*.5);m.material.rotation=r()*6+f});
 // he picks a stone up, holds it to the visor, likes it
 const g=EZ(.1,1.05,t),hx=-.45,hz=.35,o=[hx,marsH(hx,hz),hz],dn=1-g,H=[mix(.36,.40,g),mix(.42,1.14,g)+.015*Math.sin(t*8)*g];
 put(MX,0,'astro',...o,{look:.3,gx:.6,gy:mix(-.8,.15,g),nod:-.03*dn,squash:.9*dn,bob:-.10*dn,lean:.12*dn,feet:[[-.15,0],[.15,0]],smile:.3+.8*EZ(.9,1.4,t),mouth:t>1.35?.45:0,browUp:.2+.5*EZ(1.0,1.4,t),L:[-.36,.72+.05*Math.sin(t*4)],R:[H[0],H[1],1,undefined,0]},{lg:.16});
 at3(RK,(q=>[q[0],q[1]+.015,q[2]])(wR(o,0,[H[0]+.03,H[1]+.03],.25)),1.5,[.3+.5*g,.5+g*1.6,.2]);
 return MX};
// 11: dinner: twirls, lifts the fork, eats
const PST=(()=>{const r=RNG(19),a=[];for(let i=0;i<9;i++){const q=r()*6,p=[];for(let k=0;k<9;k++)p.push([Math.cos(q+k*.9)*(.022+.006*r()),.115+.012*Math.sin(k+i),Math.sin(q+k*.9)*(.022+.006*r())]);a.push(pipe(p,.0048,30,7))}for(let i=0;i<3;i++)a.push(pipe([[.015*Math.cos(i*2),.105,.015],[.024*Math.cos(i*2),.07,.018],[.02*Math.cos(i*2+.4),.035,.012]],.0045,14,7));const m=add(FK,a,new THREE.MeshPhysicalMaterial({color:0xe6bd6a,roughness:.38,clearcoat:.5,clearcoatRoughness:.3}));m.visible=false;return m})();
// the plate of spaghetti moves within reach of his fork
{const g=G3();for(const m of HK.children.slice()){if(!m.isMesh||!m.geometry)continue;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox,c=b.getCenter(V());if(m.position.length()<.001&&b.min.y>.76&&b.max.y<.95&&Math.hypot(c.x,c.z-.38)<.08&&b.max.x-b.min.x<.45){HK.remove(m);g.add(m)}}g.position.z=-.55;HK.add(g)}
mv[11]=(u,t,d)=>{al(LH,{kc:0x8fa8e8,k:.35,sc:0xffc890,gc:0x7a4a30,h:.55,rd:[-.5,.4,-.6],rc:0xffb070,r:.4},[0,1,0],[.3,1,.8]);skU.uN.value=1;skU.uPk.value=0;skU.uW.value=0;skU.sun.value.set(-.9,.4,-1).normalize();lk(1.0,.58,1.12,.40);
 path(u,[[0,[-1.15,1.10,2.15],[.06,1.20,-.6],43,-.03],[.5,[-.30,1.30,2.5],[.05,1.32,-.7],42],[1,[.80,1.72,2.7],[.0,1.40,-.7],41,.02]]);
 const up=EZ(.32,.78,t)*(1-EZ(1.0,1.3,t)),bite=EZ(.70,.80,t)*(1-EZ(.92,1.04,t)),ate=t>.93,ch=t>1.0?1:0,o=[0,0,-.60],yw=.35*Math.atan2(cam.position.x,cam.position.z+.6),tw=(1-up)*.022;
 const H=[mix(.13,.225,up)+tw*Math.cos(t*20),mix(.97,1.235,up)+tw*.5*Math.sin(t*20)];
 put(HK,0,'tele',...o,{look:.05*(1-up),gx:.15,gy:mix(-.9,-.2,up)+(ch?.6:0),nod:-.02*(1-up),smile:.5+.7*ch,mouth:Math.max(.85*bite,ch?.10+.16*Math.abs(Math.sin(t*15)):0),browUp:.2+.5*up,joy:t>1.12?1:0,tilt:.03*Math.sin(t*3),lg:.10,L:[-.24,.86,1,undefined,0],R:[H[0],H[1],1,undefined,0]},{sh:0,yaw:yw});
 const q=wR(o,0,[H[0]-.02,H[1]+.03],.24,yw);at3(FK,q,1,[mix(2.35,.35,up),0,mix(.35,1.05,up)]);PST.visible=!ate&&t>.2;
 return HK};
// 12: trip after trip; the counter runs to 1,000
const CNc=CN.children[1].material.emissiveMap;let CNv='1,000';const cnt=v=>{const s=v.toLocaleString('en-US');if(s===CNv)return;CNv=s;const x=CNc.image.getContext('2d'),w=1080,h=350;x.fillStyle='#120a08';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffb04a';x.font='900 68px MO';x.fillText('TRIP',w/2,62);x.fillStyle='#ffd06a';x.font='900 215px MO';x.fillText(s,w/2,218);CNc.needsUpdate=true};
const TRP=[{smile:1,L:HD0[0],R:[.45,1.2,1,undefined,0]},{smile:.8,look:-.3,L:[-.45,1.15,1,undefined,0],R:HD0[1]},{smile:.5,look:.3,L:[-.30,.66],R:[.42,1.0,0,undefined,0]},{smile:.3,open:.8,L:[-.24,.9,1,undefined,0],R:[.24,.9,1,undefined,0]},{smile:0,open:.65,oh:.8,browUp:.6,L:HD0[0],R:[.12,1.2,1,undefined,0]}];
mv[12]=(u,t,d)=>{al(LE,DAYL);const E1=1.3,k=clamp(t/E1),n=Math.max(1,Math.round(1000*Math.pow(k,2.6))),ph0=k*4.0+.5*k*k,ph=k<1?ph0:4.5,i=Math.floor(ph),f=ph-i;
 const day=k<1?.5+.5*Math.cos(ph*TA):1;mood(mix(.62,1,day),mix(.34,.55,day));PE.set(.92,null,1+(k<1?.45*Math.exp(-Math.pow((f-.5)/.12,2)):0));lk(mix(.84,.92,day),.62,1.12);
 path(u,[[0,[-1.15,2.75,2.35],[.02,3.16,-.9],41,-.05],[.5,[-.35,2.45,3.4],[.02,2.75,-1.1],42],[1,[.75,1.62,4.55],[.03,2.02,-1.5],43,.02]]);
 MO.g.position.set(-3.1,2.5,-3.6);MO.g.rotation.y=.42;MO.paint({smile:1},'e3');CN.visible=true;cnt(n);const pop=t>E1?1+.10*Math.exp(-(t-E1)*9)*Math.cos((t-E1)*26):1;CN.scale.setScalar(pop);CN.children[1].material.emissiveIntensity=1.4*(t>E1?1+.9*Math.exp(-(t-E1)*6):1);
 const o=[.05,.31,-1.55];if(k<1){const a=1-EZ(.36,.5,f)+EZ(.5,.64,f);const j=f<.5?i:i+1,c=mix(-.15,2.3,clamp(a));put(E,0,'tele',...o,TRP[j%TRP.length],{cut:a>.98?99:c,sg:1});if(a<.98){const P0=ST.get(E)[2],r=RNG(50+j);for(let q=0;q<90;q++){const b=r()*TA,R0=r()*.45;P0.put(o[0]+Math.cos(b)*R0,o[1]+clamp(c,0,2.2)+(r()-.25)*.7,o[2]+Math.sin(b)*R0*.4+.15,.02+.02*r(),.35,1.5,2.0,.9*(1-a))}}}
 else{const g=EZ(E1+.10,E1+.40,t),b=EZ(E1,E1+.17,t),c=mix(-.15,2.3,b),H=[mix(.32,.27,g),mix(.80,1.16,g)];put(E,0,'tele',...o,{look:.12,smile:.35,open:.6,browUp:-.1,gx:.3,L:HD0[0],R:[H[0],H[1],1,undefined,0]},{cut:b>.98?99:c,sg:1});if(b<.98){const P0=ST.get(E)[2],r=RNG(77);for(let q=0;q<90;q++){const w=r()*TA,R0=r()*.45;P0.put(o[0]+Math.cos(w)*R0,o[1]+clamp(c,0,2.2)+(r()-.25)*.7,o[2]+Math.sin(w)*R0*.4+.15,.02+.02*r(),.35,1.5,2.0,.9*(1-b))}}if(c>H[1])at3(CU,(q=>[q[0],q[1]-.03,q[2]])(wR(o,0,[H[0]+.03,H[1]],.25)),1.35,[0,-.4,0])}
 return E};
