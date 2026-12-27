import * as THREE from 'three';
import {T,M,V,PI,mat,box,plank,lathe,add,shield,spear,Sprite} from './world.js';
import {drawHorse,HC,HP,HX,HY} from './horse.js';
import {CW,CH} from './char.js';
import {RNG} from './tex2.js';
const X=V(1,0,0),Y=V(0,1,0);
const wheel=()=>{const g=new THREE.Group(),R=.42,w=[],n=8;// felloes, spokes, hub, iron tyre
 for(let i=0;i<n;i++){const s=new THREE.Shape(),a0=i/n*2*PI+.012,a1=(i+1)/n*2*PI-.012;s.absarc(0,0,R-.012,a0,a1,false);s.absarc(0,0,R-.078,a1,a0,true);const q=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:8}).translate(0,0,-.025).toNonIndexed(),p=q.attributes.position,uv=q.attributes.uv;for(let k=0;k<p.count;k++)uv.setXY(k,Math.hypot(p.getX(k),p.getY(k))*3+i*.31,(Math.atan2(p.getY(k),p.getX(k))-a0)*.4);w.push(q)}
 for(let i=0;i<10;i++)w.push(lathe([[.012,.05],[.024,.10],[.016,.22],[.021,R-.06]],10,1,1).rotateZ(i/10*2*PI));w.push(lathe([[0,-.10],[.045,-.095],[.055,-.06],[.075,-.03],[.075,.03],[.055,.06],[.045,.095],[0,.10]],24,2,1).rotateX(PI/2));add(g,w,mat(T.wood,{c:0xd89a80}));
 const i=[new THREE.TorusGeometry(R-.004,.013,8,56).scale(1,1,2)];for(const z of[-.062,.062])i.push(new THREE.TorusGeometry(.066,.009,8,24).translate(0,0,z));i.push(new THREE.SphereGeometry(.036,14,10).scale(1,1,.8).translate(0,0,.10),new THREE.SphereGeometry(.036,14,10).scale(1,1,.8).translate(0,0,-.10));for(let k=0;k<8;k++){const a=(k+.5)/8*2*PI;for(const z of[-.033,.033])i.push(new THREE.SphereGeometry(.009,8,6).translate(Math.cos(a)*(R-.045),Math.sin(a)*(R-.045),z))}add(g,i,M.iron);return g};
// wagon along +x; bed 1.55 x .86
export function wagon(kind,shafts){const g=new THREE.Group(),fl=.50,W=.37,w=[],iron=[],r=RNG(kind+3);
 for(let i=0;i<5;i++)w.push(plank(.172,1.55,.035,i*.3).rotateX(PI/2).rotateY(PI/2).translate(0,fl,-W+.07+i*.151));
 for(const s of[-1,1]){for(let k=0;k<2;k++)w.push(plank(.150,1.60,.03,k*.4+s).rotateZ(PI/2).translate(0,fl+.10+k*.158,s*(W+.02)));for(const x of[-.70,-.02,.70]){w.push(plank(.055,.46,.04,x+s).translate(x,fl+.15,s*(W+.053)));for(const y of[.10,.26])iron.push(new THREE.SphereGeometry(.013,8,6).translate(x,fl+y,s*(W+.075)))}w.push(plank(.07,1.55,.07,s).rotateZ(PI/2).translate(0,fl-.05,s*.27))}
 for(const x of[-.785,.785])for(let k=0;k<2;k++)w.push(plank(.150,.80,.03,k+x).rotateX(PI/2).rotateZ(PI/2).rotateX(0).translate(x,fl+.10+k*.158,0));
 w.push(plank(.09,1.04,.09,.2).rotateX(PI/2).translate(-.05,.42,0));
 if(shafts){w.push(plank(.20,.86,.04,.6).rotateX(PI/2).rotateZ(0).translate(.55,fl+.40,0));for(const s of[-1,1])w.push(plank(.05,1.75,.05,s*2).rotateZ(PI/2-.10).translate(1.55,.62,s*.30));for(const s of[-1,1])w.push(plank(.05,.2,.05,s).translate(.55,fl+.30,s*.33))}
 else for(const s of[-1,1]){w.push(plank(.045,.62,.045,s*2).rotateZ(PI/2+.18).translate(-1.02,fl+.10,s*.26))}
 add(g,w,mat(T.wood,{c:0xe0a08a}));add(g,iron,M.iron);g.wheels=[-1,1].map(s=>{const o=wheel();o.position.set(-.05,.42,s*(W+.145));g.add(o);return o});
 g.cargo=new THREE.Group();g.add(g.cargo);
 if(kind===0){const s0=shield();const n=shafts?7:8;for(let i=0;i<n;i++){const s=i?s0.clone():s0,x=(shafts?-.66:-.60)+i*(shafts?.125:.165);s.rotation.set(0,PI/2,(i*1.7)%1);const h=new THREE.Group();h.rotation.z=.10+.03*(r()-.5);h.position.set(x,fl+.02+.44,0);h.add(s);g.cargo.add(h)}}
 else{const s0=spear();for(let i=0;i<9;i++){const s=i?s0.clone():s0;const z=-.27+(i%5)*.135,up=.40+.05*(i%3)+(i>4?.05:0),d=V(-1,up,.02*(r()-.5)).normalize();s.quaternion.setFromUnitVectors(Y,d);const base=V(.40,fl+.07+(i>4?.05:0),z);s.position.copy(base).addScaledVector(d,2.0);g.cargo.add(s)}}
 g.roll=d=>{for(const w of g.wheels)w.rotation.z=-d/.42;g.cargo.children.forEach((c,i)=>{if(c.y0===undefined){c.y0=c.position.y}c.position.y=c.y0+.006*Math.abs(Math.sin(d*7+i*1.3))})};return g}
// oak rack holding every finished spear
export function rack(){const g=new THREE.Group(),w=[],b=[];for(const x of[-.42,.42]){for(const z of[-.16,.16]){w.push(plank(.06,1.02,.06,x+z).translate(x,.51,z))}w.push(plank(.05,.38,.05,x).rotateX(PI/2).translate(x,.16,0))}for(const y of[.32,.94])for(const z of[-.16,.16])w.push(plank(.07,.98,.045,y+z).rotateZ(PI/2).translate(0,y,z));w.push(plank(.30,.90,.03,.3).rotateX(PI/2).rotateY(PI/2).translate(0,.10,0));for(const x of[-.42,.42])for(const y of[.32,.94])b.push(new THREE.SphereGeometry(.015,10,8).translate(x,y,.19));add(g,w,mat(T.wood,{c:0xd0988a}));add(g,b,M.iron);const s0=spear();g.sp=[];for(let i=0;i<7;i++){const s=i?s0.clone():s0,d=V(.05*Math.sin(i*2.1),1,-.03+.05*Math.cos(i*1.7)).normalize();s.quaternion.setFromUnitVectors(Y,d);s.position.set(-.33+i*.11,.12,(i%2?-.06:.05)).addScaledVector(d,2.02);g.add(s);g.sp.push(s)}return g}
export class Horse extends Sprite{constructor(S,k){super(S,HP,HX,HY,CW,CH);this.k=k}show(x,z,ph,sg){this.g.visible=true;this.g.position.set(x,0,z);this.g.scale.set(sg,1,1);drawHorse(this.c,{ph,c:HC[this.k]});this.t.needsUpdate=true}}
