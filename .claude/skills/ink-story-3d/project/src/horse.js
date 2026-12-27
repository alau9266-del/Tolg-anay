// Ink horse in profile, facing +x. Foot-locked trot: planted hoof moves back exactly at body speed.
import {clamp,mix} from './tex.js';
import {canv,ik,CW,CH} from './char.js';
export const HP=400,HX=CW/2-40,HY=CH-46;const INK='#1d1420',PI=Math.PI;
export const gait=(ph,S,H,duty=.5)=>{ph=((ph%1)+1)%1;if(ph<duty)return[S*(.5-ph/duty),0];const k=(ph-duty)/(1-duty),e=k*k*(3-2*k);return[S*(-.5+e),H*Math.sin(k*PI)]};
export function drawHorse(B,o){const g=B.getContext('2d'),ph=o.ph,C=o.c;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH);g.setTransform(HP,0,0,-HP,HX,HY);g.lineCap=g.lineJoin='round';const LW=.023,st=(w=LW,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const bob=.028*Math.abs(Math.sin(ph*2*PI)),nod=.05*Math.sin(ph*4*PI+.6);
 const leg=(x,y,p,hind,far)=>{const f=gait(p,.62,.17),fx=x+(hind?-.04:.05)+f[0],fy=f[1]+.09,k=ik(x,y+bob,fx,fy,.36,.37,hind?1:-1),c=far?C.dark:C.coat;
  const seg=(a,b,w0,w1)=>{const an=Math.atan2(b[1]-a[1],b[0]-a[0])+PI/2,cx=Math.cos(an),sy=Math.sin(an);g.beginPath();g.moveTo(a[0]+cx*w0,a[1]+sy*w0);g.lineTo(b[0]+cx*w1,b[1]+sy*w1);g.arc(b[0],b[1],w1,an,an+PI,true);g.lineTo(a[0]-cx*w0,a[1]-sy*w0);g.arc(a[0],a[1],w0,an+PI,an,true);g.closePath()};
  const K=[k.ex,k.ey],F=[k.tx,k.ty];for(const pass of[0,1]){for(const[a,b,w0,w1]of[[[x,y+bob],K,hind?.125:.10,.055],[K,F,.052,.040]]){seg(a,b,w0,w1);if(!pass)st(LW*2);else{g.fillStyle=c;g.fill()}}}
  g.save();g.translate(F[0],F[1]);g.rotate(f[1]>0?-.9*f[1]/.17:0);g.beginPath();g.moveTo(-.052,.055);g.lineTo(.05,.055);g.lineTo(.045,.0);g.lineTo(-.045,0);g.closePath();g.fillStyle=far?C.dark:C.sock;g.fill();st(LW*.8);g.beginPath();g.moveTo(-.048,0);g.lineTo(.048,0);g.lineTo(.085,-.09);g.lineTo(-.06,-.09);g.closePath();g.fillStyle='#3a2a30';g.fill();st(LW*.8);g.restore()};
 leg(.40,.80,ph+.5,0,1);leg(-.44,.82,ph,1,1);
 // tail
 g.beginPath();const tw=.05*Math.sin(ph*2*PI);g.moveTo(-.60,1.12+bob);g.bezierCurveTo(-.82,1.18+bob,-.96,1.0+tw,-1.02,.62+tw);g.bezierCurveTo(-.93,.70+tw,-.90,.66,-.86,.58+tw);g.bezierCurveTo(-.82,.78,-.74,.88,-.61,.98+bob);g.closePath();g.fillStyle=C.mane;g.fill();st(LW*1.1);for(const k of[0,.04,.08]){g.beginPath();g.moveTo(-.64,1.09-k+bob);g.bezierCurveTo(-.80,1.08-k,-.90,.92-k+tw,-.95+k*.8,.70+tw);st(.008,C.maneL)}
 g.save();g.translate(0,bob);
 // body and neck as one silhouette
 const body=()=>{g.beginPath();g.moveTo(-.62,1.02);g.bezierCurveTo(-.64,1.20,-.44,1.27,-.26,1.20);g.bezierCurveTo(-.08,1.14,.10,1.16,.26,1.25);g.bezierCurveTo(.38,1.33,.46,1.50+nod*.6,.60,1.70+nod);g.lineTo(.82,1.60+nod);g.bezierCurveTo(.76,1.40+nod*.6,.70,1.20,.64,1.04);g.bezierCurveTo(.60,.86,.50,.74,.34,.71);g.bezierCurveTo(.10,.63,-.20,.64,-.36,.72);g.bezierCurveTo(-.52,.76,-.61,.86,-.62,1.02);g.closePath()};
 body();{const q=g.createLinearGradient(0,1.4,0,.62);q.addColorStop(0,C.hi);q.addColorStop(.45,C.coat);q.addColorStop(1,C.dark);g.fillStyle=q}g.fill();g.save();body();g.clip();for(const[x,y,r]of C.spots){g.beginPath();g.ellipse(x,y,r,r*.8,.3,0,7);g.fillStyle=C.spot;g.fill()}g.beginPath();g.moveTo(.33,1.18);g.bezierCurveTo(.24,1.0,.30,.86,.40,.78);st(.012,'rgba(20,8,30,.35)');g.beginPath();g.moveTo(-.34,1.12);g.bezierCurveTo(-.24,.98,-.28,.84,-.36,.76);st(.012,'rgba(20,8,30,.35)');g.restore();body();st(LW*1.2);
 // harness: saddle pad, girth, collar
 g.beginPath();g.moveTo(.02,1.17);g.quadraticCurveTo(.08,.9,.05,.67);st(.075);st(.05,'#6a3a26');st(.006,'#e0a870');
 g.beginPath();g.moveTo(-.09,1.175);g.quadraticCurveTo(.03,1.20,.15,1.21);g.lineTo(.17,1.0);g.lineTo(-.07,.97);g.closePath();g.fillStyle=C.cloth;g.fill();st(LW);g.beginPath();g.moveTo(-.05,1.0);g.lineTo(.15,1.03);st(.018,'#f0bd46');
 g.beginPath();g.moveTo(.34,1.31);g.bezierCurveTo(.40,1.10,.52,.93,.62,.93);st(.105);st(.072,'#7a4226');g.beginPath();g.moveTo(.36,1.27);g.bezierCurveTo(.42,1.10,.52,.96,.61,.955);st(.010,'#e8b27c');for(const[a,b]of[[.385,1.18],[.45,1.06],[.54,.975]]){g.beginPath();g.arc(a,b,.016,0,7);g.fillStyle='#f0bd46';g.fill();st(.008)}
 // head
 g.save();g.translate(.70,1.66+nod);g.rotate(-.10+nod*1.2);
 g.beginPath();g.moveTo(-.10,.12);g.lineTo(-.115,.27);g.lineTo(-.02,.155);g.closePath();g.fillStyle=C.dark;g.fill();st(LW);
 const hd=()=>{g.beginPath();g.moveTo(-.13,-.02);g.bezierCurveTo(-.14,.13,-.02,.19,.10,.12);g.bezierCurveTo(.22,.05,.32,-.04,.42,-.10);g.bezierCurveTo(.49,-.15,.48,-.26,.39,-.27);g.bezierCurveTo(.30,-.28,.22,-.24,.12,-.20);g.bezierCurveTo(.0,-.19,-.10,-.14,-.13,-.02);g.closePath()};hd();{const q=g.createLinearGradient(0,.15,.1,-.25);q.addColorStop(0,C.hi);q.addColorStop(1,C.coat);g.fillStyle=q}g.fill();g.save();hd();g.clip();g.beginPath();g.ellipse(.42,-.19,.13,.12,.3,0,7);g.fillStyle=C.muz;g.fill();if(C.blaze){g.beginPath();g.moveTo(.02,.17);g.quadraticCurveTo(.20,.06,.42,-.09);st(.06,'#fbf4ea')}g.restore();hd();st(LW*1.15);
 g.beginPath();g.moveTo(.02,.13);g.lineTo(.03,.29);g.lineTo(.10,.14);g.closePath();g.fillStyle=C.coat;g.fill();st(LW);
 g.beginPath();g.ellipse(.10,.02,.040,.048,0,0,7);g.fillStyle='#fff';g.fill();st(.013);g.beginPath();g.arc(.112,.015,.024,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(.103,.027,.009,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.moveTo(.055,.082);g.quadraticCurveTo(.10,.105,.15,.07);st(.018);
 g.beginPath();g.ellipse(.425,-.165,.014,.020,.4,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.moveTo(.45,-.225);g.quadraticCurveTo(.37,-.245,.31,-.205);st(.013);
 // bridle
 g.beginPath();g.moveTo(.25,.03);g.quadraticCurveTo(.23,-.12,.20,-.22);st(.034);st(.018,'#7a4226');g.beginPath();g.moveTo(-.02,.155);g.quadraticCurveTo(-.03,-.05,-.03,-.16);st(.034);st(.018,'#7a4226');g.beginPath();g.moveTo(-.03,-.10);g.lineTo(.22,-.10);st(.030);st(.015,'#7a4226');g.beginPath();g.arc(.225,-.11,.020,0,7);g.fillStyle='#f0bd46';g.fill();st(.009);
 // forelock
 g.beginPath();g.moveTo(-.05,.19);g.bezierCurveTo(.06,.20,.12,.14,.14,.05);g.bezierCurveTo(.08,.11,.02,.10,-.04,.11);g.closePath();g.fillStyle=C.mane;g.fill();st(LW*.8);g.restore();
 // mane: locks along the crest
 const L=[[.62,1.80,0],[.55,1.68,1],[.48,1.56,2],[.41,1.44,3],[.34,1.33,4]];for(const[x,y,i]of L.reverse()){const w=.03*Math.sin(ph*4*PI+i),yy=y+nod*(1-i*.22);g.beginPath();g.moveTo(x+.07,yy+.03);g.bezierCurveTo(x-.03,yy+.07,x-.13+w,yy+.0,x-.17+w,yy-.13);g.bezierCurveTo(x-.09,yy-.09,x-.02,yy-.10,x+.03,yy-.13);g.closePath();g.fillStyle=C.mane;g.fill();st(LW*.85);g.beginPath();g.moveTo(x+.02,yy+.02);g.quadraticCurveTo(x-.08+w,yy-.0,x-.11+w,yy-.08);st(.007,C.maneL)}
 g.restore();leg(-.40,.82,ph+.5,1,0);leg(.44,.80,ph,0,0)}
export const HC={blue:{coat:'#e6e0ea',hi:'#fffdf8',dark:'#a99fb8',sock:'#8d84a0',mane:'#4a4560',maneL:'#8a84a8',muz:'#b3a4b8',cloth:'#2f62c4',spot:'rgba(150,140,175,.35)',spots:[[-.45,1.05,.07],[-.3,1.12,.05],[-.36,.94,.05],[-.18,1.02,.055],[.3,1.05,.05],[-.5,.9,.045]]},
 red:{coat:'#a85a34',hi:'#d08850',dark:'#6e3424',sock:'#f3e6d6',mane:'#2e1c22',maneL:'#6a4448',muz:'#5e3028',cloth:'#c4283a',blaze:1,spot:'rgba(0,0,0,0)',spots:[]}};
