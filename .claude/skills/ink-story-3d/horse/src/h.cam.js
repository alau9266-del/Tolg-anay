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
 {n:1,ms:'paint',D:3.2,o:.45,nm:'Dolly Out',cam:(t,u)=>{const e=SO(clamp((t-.55)/1.9));return{d:mix(.60,1,e),at:[.40,.44],c:mix(.75,0,e)}}},
 {n:2,abs:1,D:2.4,nm:'Whip Pan',cam:(t,u)=>({pan:-14*DG*(1-SO(clamp(t/.22))),d:mix(.90,.86,FL_(u)),at:[.45,.56],c:.4}),mb:1},
 {n:3,abs:1,D:2.4,nm:'Foreground Slider',cam:(t,u)=>({x:mix(-.16,.14,FL_(u)),d:mix(1,.97,u),at:[.5,.6]}),hv:{1:(t,s)=>gspeed('gallop',s)*(t-.36)}},
 {n:4,abs:1,D:2.0,nm:'Crane Down + Dolly In',cam:(t,u)=>{const e=1-SO(clamp(t/1.0)),i=WN(t,kw('So',1.44)-.25,kw('So',1.44)+1.25);return{y:2.0*e,tilt:-6*DG*e,d:1.02-.02*(1-e)-.22*i,at:[.5,.52],c:.5*i}}},
 {n:26,abs:1,D:1.7,nm:'Dolly In',cam:(t,u)=>({d:mix(1.0,.84,FL_(u)),at:[.5,.46],c:.5*FL_(u)})},
 {n:5,abs:1,D:2.3,nm:'Arc',cam:(t,u)=>({d:mix(1,.97,FL_(u)),at:[.5,.55],yaw:mix(-6,3,FL_(u))*DG})},
 {n:6,abs:1,D:2.0,nm:'Pedestal Up',cam:(t,u)=>{const e=1-FL_(u);return{y:-.35*e,d:.95-.12*e,at:[.40,.60],c:.3}}},
 {n:7,abs:1,D:3.9,nm:'Dolly In + Snap Zoom',cam:(t,u)=>{const b=T1.but(),g=kw('caught.',3.46),i=WN(t,b-.04,b+.34),e=WN(t,g-.12,g+.22);return{d:mix(1,.90,clamp(t/b))-.24*i-.03*clamp((t-b)/2)-.10*e,at:[.5,mix(.50,.45,i)],c:.2+.45*i,roll:-3*DG*e}}},
 {n:8,abs:1,D:2.5,nm:'Pull Back + Push',cam:(t,u)=>{const e=1-SO(clamp(t/1.0)),s=T1.see8(),i=WN(t,s-.05,s+.55),j=WN(t,T1.joy()-.1,T1.joy()+.35);return{d:1-.13*e-.14*i+.06*j-.02*u,at:[mix(.56,.54,i),mix(.55,.53,i)],c:.5*e+.5*i,yaw:(5*e-2.5*i)*DG}}},
 {n:9,abs:1,D:2.0,nm:'Pan Reveal',cam:(t,u)=>{const e=FL_(u);return{d:mix(.98,.92,e),x:mix(-.07,.05,e),at:[.48,.50],c:.3}}},
 {n:10,abs:1,D:1.9,nm:'Dolly In + Punch',cam:(t,u)=>{const a=T1.all(),i=WN(t,a-.12,a+.32),k=T1.tick(),e=WN(t,k-.2,k+.5);return{d:1-.05*e-.02*u-.07*i,at:[.63,.50],c:.40*e+.45*i,yaw:mix(-2,2,u)*DG}}},
 {n:11,abs:1,D:4.4,nm:'Insert (hand)',cam:(t,u)=>{const c=T1.pats(),l=T1.walks(),m=T1.palm(),y=T1.paint(),a=WN(t,c-.5,c+.4)*(1-WN(t,l-.1,l+.6)),e=WN(t,m-.10,m+.62),z=WN(t,y+.06,y+.42);return{d:1-.02*t/3-.12*a-.17*e-.16*z,at:[mix(mix(.55,.40,e),.47,z),mix(.50,.49,z)],c:.35*a+.55*e+.25*z,roll:-2.5*DG*z}}},
 {n:12,abs:1,D:2.6,nm:'Tilt Down',cam:(t,u)=>{const e=1-SO(clamp((t-.02)/.70));return{tilt:4*DG*e,d:mix(1,.88,FL_(u)),at:[.5,.55],c:.3*FL_(u)}}},
 {n:13,abs:1,D:4.3,nm:'Slider + Whip Back',cam:(t,u)=>{const n=T1.same(),a=T1.week(),k=T1.kid(),b=WN(t,n-.45,n+.15),r=WN(t,a-.52,a-.06),q=WN(t,k-.05,k+.4),e=b*(1-r),l=WN(t,.15,1.0);return{d:mix(mix(.90,.84,l),.70,e)-.06*r*(1-q)+.05*q-.01*u,at:[mix(mix(.36,.66,e),.50,q),mix(.50,.53,e)],c:mix(.8,.6,q),roll:-4*DG*r}}},
 {n:14,abs:1,D:1.67,nm:'Backward Tracking',oz:t=>4.6*(t-.76),cam:(t,u)=>{const e=FL_(u);return{y:.9*e,tilt:-3*DG*e,d:mix(.80,1,e),at:[.45,.62]}}},
 {n:15,abs:1,D:2.87,nm:'Backward Tracking',oz:(t,D)=>6*(t-D),cam:(t,u)=>{const w=K2('already',1.64),e=SO(clamp((t-w+.45)/1.3));return{d:mix(1.0-.05*u,.80-.03*u,e),at:[.5,mix(.60,.52,e)],c:.55*e,yaw:mix(-5,3,FL_(u))*DG}}},
 {n:16,abs:1,D:2.57,nm:'Extreme Close-Up',oz:(t,D)=>6*(t-D),cam:(t,u)=>{const d=K2('nose.',1.20),n=K2('Oh',1.75),e=SO(clamp((t-d+.6)/.9)),f=SO(clamp((t-n+.10)/.55)),q=clamp((t-n)/1.4);return{d:1.02-.03*u-.20*e-.20*f-.05*q,at:[.55,.42],c:.40*e+.30*f,roll:-3*DG*f}}},
 {n:17,ms:'gallop',D:2.4,nm:'Side Tracking',cam:null},
 {n:18,abs:1,D:2.83,nm:'Backward Orbit + Dolly In',ox:t=>OX18(t),cam:(t,u)=>{const e=FL_(clamp(t/1.7)),f=SO(clamp((t-K2('completely',1.40)+.05)/1.1));return{yaw:mix(17,-3,e)*DG,d:mix(.92,1,e)-.20*f-.02*u,at:[.42,mix(.55,.47,f)],c:.45*f,y:.25*(1-e)}}},
 {n:19,abs:1,D:2.8,nm:'Dolly In + Whip Pan',cam:(t,u)=>{const D=MVP.D,w=clamp((t-D+.22)/.22),e=SO(clamp((t-.10)/1.0)),f=SO(clamp((t-K2('Look',2.23)+.35)/.6)),g=SO(clamp((t-K2('points',1.18))/.6))*(1-f);return{d:1-.10*e-.03*u+.04*g-.08*f,at:[.60,.52],c:.45*e+.15*g,pan:-60*DG*w*w*w}},mb:1,hv:{1:(t,s)=>gspeed('walk',s)*(t-1.5),2:(t,s)=>gspeed('walk',s)*(t-1.5)}},
 {n:20,abs:1,D:1.63,nm:'Side Tracking',ox:t=>gspeed('walk',1.015)*(t-.8),cam:(t,u)=>({pan:-50*DG*(1-SO(clamp(t/.30))),d:mix(1,.92,u),at:[.55,.55]}),mb:1},
 {n:21,abs:1,D:1.6,nm:'Side Tracking',ox:t=>gspeed('walk',1.05)*(t-.8),cam:(t,u)=>({x:mix(-.25,.20,FL_(u)),d:mix(.98,.90,u),at:[.58,.52]})},
 {n:22,abs:1,D:2.47,nm:'Side Tracking + Dolly In',ox:t=>gspeed('walk',1.06)*(wz22(t)-1.3),wt:{0:t=>wz22(t)},cam:(t,u)=>{const z=K2("It's",1.66),e=SO(clamp((t-z+.20)/.75));return{d:mix(1-.05*u,.76-.04*u,e),at:[.5,mix(.55,.50,e)],c:.45*e}}},
 {n:23,abs:1,D:3.17,nm:'Dutch Angle',cam:(t,u)=>{const f=K2('Disqualified!',1.75),g=FL_(clamp((t-.3)/(f-.3))),e=OV(f-.02,.30,t,1.2),a=SO(clamp((t-K2('All',2.56)+.15)/.6)),sh=t>f?Math.exp(-5*(t-f)):0;return{roll:(4*g+4*e)*DG+.010*sh*Math.sin(t*60),d:1.06-.06*g-.12*e+.07*a-.015*u,at:[.60,.45],c:.40*g,y:.03*sh*Math.sin(t*50),pan:-48*DG*(1-SO(clamp(t/.34)))}},mb:1},
 {n:24,abs:1,D:5.0,nm:'Reflection + Tilt Up, Tracking, Dolly In',ox:t=>OX24(t),hv:{0:(t,s)=>V24()*(t-TA24())-OX24(t)},cam:(t,u)=>{const e=1-SO(clamp((t-.25)/1.3)),b=K2('boy,',3.45),f=SO(clamp((t-b+.75)/1.2));return{y:-.62*e,tilt:-6.5*DG*e,d:mix(1-.10*e-.06*clamp(t/3),.60-.05*clamp((t-b)/1.6),f),at:[.45,mix(.62,.46,f)],c:.75*f,yaw:-4*DG*f}}},
 {n:25,abs:1,D:3.43,nm:'Crane, chest, Dolly Out',cam:(t,u)=>{const h=K2('chest',1.32),l=K2('We',2.22),a=SO(clamp((t-h+.40)/.65)),e=SO(clamp((t-l+.45)/.80)),q=clamp((t-l)/2);return{d:mix(mix(.62-.04*clamp(t),.80,a),1.0-.05*q,e),at:[mix(mix(.70,.42,a),.66,e),mix(mix(.47,.64,a),.45,e)],c:mix(.85,.10*q,e),y:-.15*(1-a)}}}];
const CLEN=CM.reduce((a,b)=>a+b.D,0);window.CLEN=CLEN;window.CMAP=CM.map(c=>[c.n,c.D,c.nm]);
function shotAt(T){let i=0;while(i<CM.length-1&&T>=CM[i].D-1e-6){T-=CM[i].D;i++}return[CM[i],T,i]}
window.camv=(T0,q=.92)=>{const[c,t,i]=shotAt(T0);U=t/c.D;uT.value=t+i*7;resetP();CAMO=null;SKD.a=0;MVP={t,D:c.D,cam:c.cam,hv:c.hv,act:c.act};OX=c.ox?c.ox(t):0;OZ=c.oz?c.oz(t):0;
 let bx=0;if(c.mb){const h=1/60,a=c.cam(Math.max(0,t-h),0).pan||0,b=c.cam(t+h,0).pan||0;bx=(b-a)*.55/(2*Math.atan(Math.tan(37*PI/360)*.5625))}FL.uMb.value.set(clamp(bx,-.5,.5),0);
 let S;if(c.ms){const m=MVP;MVP=c.cam?{t,D:c.D,cam:c.cam}:null;S=MS[c.ms](t+(c.o||0))}else S=pics[c.n]();if(['barnN'].length&&[1,2,5,6,7].includes(c.n)&&!c.ms)motes(S,110,0xffcf90,{w:2.6,h:3,a:1,s:.020});
 for(const[,s]of sceneOf)s.P.end();draw(S);og.clearRect(0,0,W,HH);og.drawImage(R.domElement,0,0,W,HH);U=null;MVP=null;OX=OZ=0;FL.uMb.value.set(0,0);return acc.toDataURL('image/jpeg',q).slice(23)};
