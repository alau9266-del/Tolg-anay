// ================= skeletal animation: bones -> skinned ink drawing. Everything is a pure function of time/phase, so frames can be rendered in any order.
const TA=Math.PI*2,sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},rot=(p,o,a)=>{const c=Math.cos(a),s=Math.sin(a),x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*c-y*s,o[1]+x*s+y*c]};
export const SKD={a:0}; // x-ray strength
export function xray(g,chains,flip=1){const a=SKD.a;if(a<=0)return;g.save();g.globalAlpha=a;g.lineCap='round';for(const C of chains){g.beginPath();C.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle='#06222c';g.lineWidth=.050;g.stroke();g.strokeStyle='#38f0ff';g.lineWidth=.026;g.stroke()}for(const C of chains)for(const p of C){g.beginPath();g.arc(p[0],p[1],.036,0,7);g.fillStyle='#06222c';g.fill();g.beginPath();g.arc(p[0],p[1],.024,0,7);g.fillStyle='#ffe14a';g.fill()}g.restore()}
// ---- horse. bones: root > pelvis, root > chest > neck > head ; tail chain on the pelvis ; legs hang on pelvis/chest and are solved to planted hooves
const JP=[-.14,1.26],JC=[.12,1.28],NB=[.54,1.30],RT=[0,1.1];
export function horseBones(gt,ph,t){
 const c=(k,a)=>Math.cos(TA*(k*ph-a));let b;
 // gallop: hind pair lands (.0) -> stretched (.31) -> fore pair carries (.56) -> gathered in the air (.82)
 if(gt==='gallop')b={y:.055*c(1,.86),pit:.060*c(1,.0),pel:.15*c(1,.82),che:-.055*c(1,.82),nk:-.085*c(1,.16),hd:.075*c(1,.30),br:0,sc:.05};
 else if(gt==='walk')b={y:.013*c(2,.10),pit:.012*c(2,.32),pel:.026*c(1,.05)+.012*c(2,.2),che:.016*c(1,.55),nk:-.048*c(2,.18),hd:.040*c(2,.32),br:.006*Math.sin(t*2.4),sc:.028};
 else b={y:.003*Math.sin(t*1.9),pit:.004*Math.sin(t*.8),pel:.010*Math.sin(t*.8+1),che:.006*Math.sin(t*1.9),nk:.022*Math.sin(t*1.3)+.012*Math.sin(t*2.9+1),hd:.030*Math.sin(t*1.3-.7),br:.014*Math.sin(t*1.9),sc:0};
 const root=p=>{const q=rot(p,RT,b.pit);return[q[0],q[1]+b.y]};
 // two-bone linear skinning along the trunk, breathing belly
 const X=p=>{const w=sm(-.42,.36,p[0]),A=rot(p,JP,b.pel),B=rot(p,JC,b.che),be=sm(1.12,.72,p[1])*Math.max(0,1-Math.abs(p[0]+.02)/.62);return root([A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w-b.br*be])};
 const poll=p=>X(rot(p,NB,b.nk));
 return{...b,X,poll,head:b.pit+b.che+b.nk+b.hd,jp:X(JP),jc:X(JC),nb:X(NB)}}
// chain with travelling delay: every bone repeats what the bone before it did a moment earlier
export function chain(P,f){const o=[P[0]];for(let i=1;i<P.length;i++){const d=[P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]],a=f(i/(P.length-1)),c=Math.cos(a),s=Math.sin(a),q=o[i-1];o.push([q[0]+d[0]*c-d[1]*s,q[1]+d[0]*s+d[1]*c])}return o}
// ---- people. extra channels: hip (pelvis aside), hipr (pelvis roll), arc (spine bend), shr (shoulder roll), nk (neck), br (breath)
export const idleB=(t,s=1)=>{const w=t*1.05+s*2.1,a=Math.sin(w),b=Math.sin(t*2.1+s);return{hip:.022*a,hipr:.010*a,arc:-.010*a,shr:-.030*a+.006*b,nk:.035*Math.sin(w-.7),br:.018*b}};
// u: steps phase (0..1 = two steps), a: strength
export const walkB=(u,d,a=1)=>{const s=Math.sin(TA*u),c=Math.cos(TA*u);return{hip:.020*c*a,hipr:-.022*c*a,arc:-.012*c*a,shr:.050*c*a,nk:-.028*Math.cos(TA*u-.6)*a,br:0,sw:s*a,swl:Math.sin(TA*u-.55)*a}};
// rider: pelvis glued to the saddle, spine takes the shock, head arrives last
export const rideB=(gt,ph,t)=>{const c=(k,a)=>Math.cos(TA*(k*ph-a));return gt==='gallop'?{ly:.034*c(1,.98),lean:.055*c(1,.08),arc:-.034*c(1,.14),nk:.095*c(1,.28),shr:.02*c(1,.2),sq:.14*Math.max(0,c(1,.55)),br:0}:gt==='walk'?{ly:.007*c(2,.2),lean:.014*c(2,.3),arc:.014*c(1,.1),nk:.030*c(2,.45),shr:.030*c(1,.1),sq:0,br:0}:{ly:0,lean:0,arc:.008*Math.sin(t*1.1),nk:.03*Math.sin(t*1.1-.6),shr:.012*Math.sin(t*1.1),sq:0,br:.014*Math.sin(t*2.1)}};
