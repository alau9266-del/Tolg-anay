// ================= camera moves. The still picture is the anchor: every move starts or ends on its framing, the sprites stay where the picture put them.
var OX=0,OZ=0,MVP=null; // OX/OZ: camera and actors travel together through the set (tracking shots)
const SO=u=>u*u*u*(u*(u*6-15)+10),FL_=u=>mix(u,SO(u),.62); // FL_: eases but never stands still
// m: d distance to the subject (1 = the picture), at [u,v] subject on screen, c 0..1 how far the subject is brought to the middle, yaw/el orbit, pan/tilt, roll, y crane, fov, foc focus distance factor
function rig3(B,t0,f,b,fov){const m=MVP.cam(MVP.t,MVP.t/MVP.D),at=m.at||[.5,.5],r=ray(...at),k=(m.sf||f)/Math.hypot(...r),S=V(B[0]+r[0]*k,B[1]+r[1]*k,B[2]+r[2]*k),q=V(...B).sub(S),d=m.d===undefined?1:m.d;
 const E=new THREE.Euler(-(m.el||0),m.yaw||0,0,'YXZ');q.applyEuler(E).multiplyScalar(d);const p=S.clone().add(q),n=MVP.t;p.x+=(m.x||0)+.010*Math.sin(n*1.3);p.y+=(m.y||0)+.007*Math.sin(n*1.7+1);p.y=Math.max(p.y,.16);
 const dir=V(0,Math.sin(t0),-Math.cos(t0)).applyEuler(E),to=S.clone().sub(p).normalize();dir.lerp(to,m.c||0).normalize();let az=Math.atan2(dir.x,-dir.z)+(m.pan||0),e=Math.asin(dir.y)+(m.tilt||0);const g=[p.x+Math.sin(az)*Math.cos(e)*10,p.y+Math.sin(e)*10,p.z-Math.cos(az)*Math.cos(e)*10];
 look([p.x,p.y,p.z],g,(m.foc||1)*Math.max(p.distanceTo(S),.5),(m.dof||1)*b,m.fov||fov);if(m.roll)cam.rotateZ(m.roll);cam.updateMatrixWorld()}
const DG=PI/180,wk=(v,dir=1,k=0)=>(t,s)=>dir*gspeed('walk',s,v)*(t-k),
 stroll=(d,v,t0=0)=>(p,t,s)=>{const x=v*(t+t0);return{p:walk({...p,wk:1},x/s+3,d,1),dx:d*v*t}},
 laugh=(p,t)=>{const q=Math.abs(Math.sin(t*9));return{p:{...p,bob:(p.bob||0)+.014*q,nk:.07*Math.sin(t*4.5),shr:.05*Math.sin(t*4.5+.5),mouth:(p.mouth||.6)*(.7+.4*q)}}},
 shiver=(p,t)=>({p:{...p,dx:.006*Math.sin(t*46),arc:.010*Math.sin(t*31)}});
// n picture, D seconds, nm name of the move, cam(t,u)
const CM=[
 {n:1,ms:'paint',D:3.2,nm:'Dolly Out',cam:(t,u)=>{const e=SO(clamp((t-.55)/1.9));return{d:mix(.60,1,e),at:[.30,.44],c:mix(.55,0,e)}}},
 {n:2,D:2.4,nm:'Whip Pan',cam:(t,u)=>({pan:-14*DG*(1-SO(clamp(t/.45))),d:mix(.94,.80,FL_(u)),at:[.45,.56],c:.5*FL_(u)}),mb:1},
 {n:3,D:2.4,nm:'Foreground Slider',cam:(t,u)=>({x:mix(-.55,.40,FL_(u)),d:mix(1,.94,u),at:[.5,.6]}),hv:{1:(t,s)=>gspeed('gallop',s)*(t-1.15)}},
 {n:4,D:2.0,nm:'Crane Down',cam:(t,u)=>{const e=1-FL_(u);return{y:2.6*e,tilt:-8*DG*e,d:1+.02*e,at:[.5,.6]}},act:{0:stroll(-1,.75),2:stroll(1,.7)}},
 {n:26,D:1.7,nm:'Dolly In',cam:(t,u)=>({d:mix(1.0,.74,FL_(u)),at:[.5,.58],c:.6*FL_(u)})},
 {n:5,D:2.3,nm:'Arc',cam:(t,u)=>({d:mix(.88,.99,FL_(u)),at:[.5,.55],yaw:mix(-9,5,FL_(u))*DG})},
 {n:6,D:2.0,nm:'Pedestal Up',cam:(t,u)=>{const e=1-FL_(u);return{y:-.95*e,d:1-.22*e,at:[.30,.62],c:.35*e}},act:{0:laugh}},
 {n:7,D:2.0,nm:'Dolly In',cam:(t,u)=>({d:mix(1,.72,FL_(u)),at:[.5,.47],c:.4*FL_(u)}),act:{0:laugh}},
 {n:8,D:3.0,nm:'Push-Through (orqaga)',cam:(t,u)=>{const e=1-FL_(u);return{d:1-.38*e,at:[.62,.55],c:.5*e,yaw:6*DG*e}}},
 {n:9,D:2.0,nm:'Pan Reveal',cam:(t,u)=>{const e=FL_(u);return{d:mix(.80,.92,e),at:[mix(.26,.62,e),.50],c:.75}}},
 {n:10,D:1.8,nm:'Dolly In',cam:(t,u)=>({d:mix(1,.80,FL_(u)),at:[.66,.55],c:.75*FL_(u)})},
 {n:11,D:2.6,nm:'Insert (kaft)',cam:(t,u)=>{const e=SO(clamp((t-.6)/1.2));return{d:mix(1-.03*u,.70-.03*u,e),at:[.52,.56],c:.55*e}}},
 {n:12,D:2.6,nm:'Tilt Down',cam:(t,u)=>{const e=1-SO(clamp((t-.35)/1.5));return{tilt:13*DG*e,d:mix(1,.90,FL_(u)),at:[.5,.6]}},act:{1:shiver}},
 {n:13,D:3.0,nm:'Slider + Dutch',cam:(t,u)=>{const e=SO(clamp((t-.5)/1.7));return{d:.82,at:[mix(.30,.66,e),.52],c:.8,roll:mix(0,-7,e)*DG}},act:{0:laugh}},
 {n:14,D:2.0,nm:'Backward Tracking',oz:t=>4.6*(t-1.1),cam:(t,u)=>{const e=FL_(u);return{y:.9*e,tilt:-3*DG*e,d:mix(.80,1,e),at:[.45,.62]}}},
 {n:15,D:2.8,nm:'Backward Tracking',oz:t=>6*(t-2.8),cam:(t,u)=>({d:mix(1.0,.78,FL_(u)),at:[.5,.60],c:.4*u,yaw:mix(-5,3,u)*DG}),act:{0:laugh}},
 {n:16,D:2.8,nm:'Extreme Close-Up',oz:t=>6*(t-2.8),cam:(t,u)=>{const e=SO(clamp((t-.9)/1.3));return{d:mix(1.02-.04*u,.62-.03*u,e),at:[.55,.42],c:.7*e}}},
 {n:17,ms:'gallop',D:2.4,nm:'Side Tracking',cam:null},
 {n:18,D:2.4,nm:'Backward Orbit',ox:t=>-gspeed('walk',1)*(t-1.2),cam:(t,u)=>({yaw:mix(17,-3,FL_(u))*DG,d:mix(.92,1,FL_(u)),at:[.42,.55],y:.25*(1-u)})},
 {n:19,D:2.4,nm:'Dolly In + Whip Pan',cam:(t,u)=>{const w=clamp((t-2.0)/.4);return{d:mix(1,.80,FL_(clamp(t/2))),at:[.60,.52],c:.5*FL_(clamp(t/2)),pan:-70*DG*w*w*w}},mb:1,hv:{1:(t,s)=>gspeed('gallop',s)*.6*(t-2.4),2:(t,s)=>gspeed('gallop',s)*.6*(t-2.4)},act:{0:shiver}},
 {n:20,D:2.0,nm:'Side Tracking',ox:t=>gspeed('walk',1)*(t-1),cam:(t,u)=>({pan:-55*DG*(1-SO(clamp(t/.4))),d:mix(1,.92,u),at:[.55,.55]}),mb:1},
 {n:21,D:1.8,nm:'Side Tracking',ox:t=>gspeed('walk',1)*(t-.9),cam:(t,u)=>({x:mix(-.35,.25,FL_(u)),d:mix(.96,.86,u),at:[.58,.50]})},
 {n:22,D:2.2,nm:'Dolly In',ox:t=>gspeed('walk',1)*(t-1.1),cam:(t,u)=>{const e=SO(clamp((t-.4)/1.2));return{d:mix(1-.03*u,.64-.03*u,e),at:[.66,.50],c:.65*e}}},
 {n:23,D:2.2,nm:'Dutch Angle',cam:(t,u)=>({roll:9*DG,d:mix(1,.80,FL_(u)),at:[.66,.45],c:.4*FL_(u),pan:-48*DG*(1-SO(clamp(t/.38)))}),mb:1},
 {n:24,D:3.0,nm:"Reflection + Tilt Up",hv:{0:(t,s)=>gspeed('walk',s,1)*(t-1.9)},cam:(t,u)=>{const e=1-SO(clamp((t-.45)/1.5));return{y:-1.05*e,tilt:-13*DG*e,d:mix(.90,1,1-e)-.04*u,at:[.45,.62]}}},
 {n:25,D:2.6,nm:'Crane Up + Dolly Out',cam:(t,u)=>{const e=1-FL_(u);return{d:1-.42*e,at:[.74,.50],c:.75*e,y:-.35*e}},act:{3:laugh}}];
const CLEN=CM.reduce((a,b)=>a+b.D,0);window.CLEN=CLEN;window.CMAP=CM.map(c=>[c.n,c.D,c.nm]);
function shotAt(T){let i=0;while(i<CM.length-1&&T>=CM[i].D-1e-6){T-=CM[i].D;i++}return[CM[i],T,i]}
window.camv=(T0,q=.92)=>{const[c,t,i]=shotAt(T0);U=t/c.D;uT.value=t+i*7;resetP();CAMO=null;SKD.a=0;MVP={t,D:c.D,cam:c.cam,hv:c.hv,act:c.act};OX=c.ox?c.ox(t):0;OZ=c.oz?c.oz(t):0;
 let bx=0;if(c.mb){const h=1/60,a=c.cam(Math.max(0,t-h),0).pan||0,b=c.cam(t+h,0).pan||0;bx=(b-a)*.55/(2*Math.atan(Math.tan(37*PI/360)*.5625))}FL.uMb.value.set(clamp(bx,-.5,.5),0);
 let S;if(c.ms){const m=MVP;MVP=c.cam?{t,D:c.D,cam:c.cam}:null;S=MS[c.ms](t)}else S=pics[c.n]();if(['barnN'].length&&[1,2,5,6,7].includes(c.n)&&!c.ms)motes(S,110,0xffcf90,{w:2.6,h:3,a:1,s:.020});
 for(const[,s]of sceneOf)s.P.end();draw(S);og.clearRect(0,0,W,HH);og.drawImage(R.domElement,0,0,W,HH);U=null;MVP=null;OX=OZ=0;FL.uMb.value.set(0,0);return acc.toDataURL('image/jpeg',q).slice(23)};
