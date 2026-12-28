// ================= the film: cuts, voices, captions on top of the moving shots of h.cam.js
const FM=FILMDATA,LIP=(s,T)=>{const a=FM.env[s];return a?(a[Math.round(T*30)]||0):0};
const cap=T=>{const c=FM.cap.find(c=>T>=c[1]-.02&&T<c[2]-.02);if(c)text(c[0],1+.10*Math.exp(-(T-c[1]+.02)*16),c[3])};
function core(c,t,D,o={}){U=clamp(t/D);const i=CM.indexOf(c),z=c.D>D?c.D/D:1;uT.value=t+i*7;resetP();CAMO=null;SKD.a=0;
 const A=(typeof ACT1!=='undefined'&&ACT1[c.n])||(typeof ACT2!=='undefined'&&ACT2[c.n])||{},kk=o.k||((n,d)=>d),cm=c.cam&&((s,u)=>c.cam(c.abs?s:s*z,u));
 MVP={t,D,cam:cm,hv:c.hv,act:A.act||c.act,ha:A.ha,lip:o.lip||0,k:kk};OX=c.ox?c.ox(t,D):0;OZ=c.oz?c.oz(t,D):0;
 let bx=0;if(c.mb){const h=1/60,a=cm(Math.max(0,t-h),0).pan||0,b=cm(t+h,0).pan||0;bx=(b-a)*.55/(2*Math.atan(Math.tan(37*PI/360)*.5625))}FL.uMb.value.set(clamp(bx,-.5,.5),0);
 let S;if(o.sub){const m=MVP;MVP=null;S=SUBSHOT(t,D,FM.senv);MVP=m}else if(c.ms){MVP=c.cam?{t,D,cam:cm}:null;S=MS[c.ms](t+(c.o||0),D)}else S=pics[c.n]();if([2,5,6,7].includes(c.n)&&!c.ms&&!o.sub)motes(S,110,0xffcf90,{w:2.6,h:3,a:1,s:.020});
 for(const[,s]of sceneOf)s.P.end();draw(S);og.clearRect(0,0,W,HH);og.drawImage(R.domElement,0,0,W,HH);U=null;MVP=null;OX=OZ=0;FL.uMb.value.set(0,0)}
window.glOK=()=>!R.getContext().isContextLost();
window.film=(T,q=.93)=>{let s=FM.shots[FM.shots.length-1];for(const x of FM.shots)if(T>=x[1]-1e-4&&T<x[2]-1e-4){s=x;break}const[n,a,b,who]=s,t=T-a,D=b-a;
 if(n===0){core(CM[0],t,D,{sub:1});SB.s1=.22;SB.click=D*(SUBSHOT.click||.62);SB.s3=D+.02;subscribe(t);og.save();og.translate(0,70);cap(T);og.restore()}else core(CM.find(c=>c.n===n),t,D,{lip:who?LIP(who,T):0,k:(w,d)=>{const[x,j]=w.split('#');let i=+(j||1);for(const g of FM.g)for(const q of g.w)if(q[1]>=a-.02&&q[1]<b&&q[0]===x&&!--i)return q[1]-a;return d}});if(n)cap(T);return acc.toDataURL('image/jpeg',q).slice(23)};
