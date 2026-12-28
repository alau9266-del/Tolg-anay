// shots of part a (1,3,4,5,6): mv[n]=(u,t,d)=>{...;return Scene}
const aMO=()=>{MO.g.position.set(-3.1,2.5,-3.6);MO.g.rotation.y=.42},aMR=()=>{MO.g.position.set(3.2,2.5,-3.9);MO.g.rotation.y=-.3};
const aS=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
// atoms: n specks, each lives 1/v seconds; f(i,k,rnd)=>[x,y,z,size,brightness]
const aFly=(S,n,v,t,seed,f)=>{const P0=ST.get(S)[2],r=RNG(seed);for(let i=0;i<n;i++){const o=r(),q=[r(),r(),r(),r()],c=t*v*(.75+.5*q[3])+o,k=c%1,w=f(k,q,t-k/(v*(.75+.5*q[3])));if(!w||w[4]<=0)continue;P0.put(w[0],w[1],w[2],w[3],.35,1.5,2.0,w[4])}};
// 1: he walks in with his back to us, steps up on the ring, turns round and faces out, free to talk
mv[1]=(u,t,d)=>{al(LE,DAYL);PE.set(.92);lk(.92,.60,1.12);aMO();MO.paint({smile:1,look:.1,L:[-.3,.62],R:[.4,.8]},'e3');
 path(u,[[0,[2.55,.62,5.0],[.75,1.25,.9],46],[.38,[1.75,1.05,5.55],[.35,1.45,-.3],44],[.72,[.95,1.5,5.75],[.10,1.62,-.9],42],[1,[.55,1.68,5.9],[-.02,1.68,-.95],42]]);
 const T1=2.35,s=clamp(t/T1),D=s<.86?s*1.075:.9245+.0755*(1-Math.pow(1-(s-.86)/.14,2)),A=[1.05,2.15],B=[.22,-.42],x=mix(A[0],B[0],D),z=mix(A[1],B[1],D),L=Math.hypot(A[0]-B[0],A[1]-B[1]),dist=D*L;
 // the step: ring edge is 1.64 m from the pod's middle
 const R0=Math.hypot(x,z+1.9),y=.15*ss(1.98,1.66,R0),vx=(B[0]-A[0])/L,vz=(B[1]-A[1])/L,cy=Math.atan2(cam.position.x-x,cam.position.z-z),lat=vx*Math.cos(cy)-vz*Math.sin(cy);
 const a=1-aS(T1-.32,T1,t),tr=1-aS(T1-.1,T1+.55,t),w=aS(T1+.65,T1+1.1,t);
 let p={turn:tr,look:mix(-.1,0,1-tr),smile:mix(.4,1.15,1-tr),browUp:.45*(1-tr),gx:0,mouth:0,L:[-.31,.64],R:[mix(.31,.45,w),mix(.64,1.06+.035*Math.sin(t*9),w),0,undefined,0]};p=walk(p,dist,clamp(lat,-1,1),a,.80);if(a<=0)p.dir=undefined;
 put(E,0,'tele',x,y,z,p);
 const g=aS(.25,.8,t),n=aS(2.9,3.4,t);put(E,1,'e2',-.86,0,.55,{look:mix(.55,.45,n),gx:.5,smile:.9,mouth:0,browUp:.2+.25*g,L:[-.30,.66],R:[mix(.31,.46,g)+.02*Math.sin(t*3.1),mix(.66,1.06,g)+.03*Math.sin(t*2.3),0,undefined,0],lean:.02*g},{lg:.14});return E};
// 3: the door slides shut round him while we travel round the glass; he looks after it, then doubts
mv[3]=(u,t,d)=>{al(LE,DAYL);const c=EZ(.10,1.15,t);PE.set(.92*(1-c));mood(1-.22*aS(1.1,2.4,t),.55-.12*aS(1.1,2.4,t));lk(.88,.64,1.10);aMR();MO.paint({smile:1},'e3');
 const o=(r,a,y)=>[Math.sin(a)*r,y,-1.75+Math.cos(a)*r];path(u,[[0,o(3.75,.86,2.45),[.05,1.45,-1.7],43],[.33,o(3.6,.40,2.0),[.03,1.52,-1.72],42],[.68,o(3.3,-.16,1.55),[0,1.60,-1.72],41],[1,o(3.05,-.52,1.42),[0,1.68,-1.72],40]]);
 const j=PU(1.18,.10,t),w=aS(1.25,1.7,t),h=aS(1.7,2.2,t),q=aS(2.2,2.5,t);
 put(E,0,'tele',0,.31,-1.72,{look:mix(mix(.55,-.25,c),.30*Math.sin((t-1.7)*1.6)*h+.1,w),gx:mix(mix(.8,-.4,c),.7*Math.sin((t-1.6)*2.1),w),gy:mix(.1,.35,h*(.5+.5*Math.sin(t*1.7))),smile:mix(.9,-.7,w),browUp:mix(.3,.75,w),brow:-.7*w,open:1+.2*j,hop:.03*j,L:[mix(-.31,-.23,h),mix(.66,1.02,h),1,undefined,0],R:[mix(.31,.28,h),mix(.66,1.12,h),1,undefined,0],mark:q>0?['?',q]:undefined});return E};
// 4: the ring climbs from the feet to the hat, the camera climbs with it in a spiral
mv[4]=(u,t,d)=>{al(LE,DARK);mood(.35,.22);const y=mix(.50,2.42,mix(u,aS(0,1,u),.45));PE.set(0,y,1.1);lk(1.0,.62,1.16,.42);aMR();MO.paint({smile:1},'e3');
 const o=(r,a,h)=>[Math.sin(a)*r,h,-1.72+Math.cos(a)*r];path(u,[[0,o(2.95,.44,.62),[.02,1.12,-1.72],47],[.34,o(2.85,.16,1.0),[.01,1.42,-1.72],46],[.68,o(2.85,-.20,1.60),[0,1.58,-1.72],44],[1,o(2.98,-.54,2.12),[0,1.70,-1.72],43]]);
 const e=1.98,near=PU(1.75,.40,y),up=aS(1.7,2.3,y);put(E,0,'tele',0,.31,-1.72,{look:.12*Math.sin(t*1.9),gx:.2*Math.sin(t*2.6),gy:clamp((y-e)/.7,-1,1),oh:.35+.55*aS(1.0,1.8,y),browUp:.6+.4*near,open:mix(1.05,1.3,near)*(1-.75*PU(e,.10,y)),fear:.15+.3*near,hatUp:.035*PU(2.25,.12,y),L:[-.31-.05*aS(.8,1.3,y),.66+.10*aS(.8,1.3,y),0,undefined,0],R:[.31+.05*aS(.8,1.3,y),.66+.10*aS(.8,1.3,y),0,undefined,0]});
 aFly(E,170,.85,t,5,(k,q)=>{const a=q[0]*TA+t*1.1,r=.30+.42*q[1],Y=y-.05-k*.75*(.4+q[2]);return Y<.36?null:[Math.cos(a)*r,Y,-1.72+Math.sin(a)*r*.75,.016+.026*q[2],(1-k)*Math.min(1,k*8)]});
 aFly(E,70,.7,t,11,(k,q)=>{const a=q[0]*TA-t,r=.25+.5*q[1],Y=y+.05+k*.8;return Y>2.66?null:[Math.cos(a)*r,Y,-1.72+Math.sin(a)*r*.75,.012+.02*q[2],(1-k)*.8*Math.min(1,k*8)]});return E};
// 5: we fly along the beam, out of the Earth's light and on to Mars
mv[5]=(u,t,d)=>{lk(1.0,.5,1.16,.30);EAR.position.set(-2.1,-3.5,0);EAR.scale.setScalar(3.5);EAR.rotation.set(.2,1.2+t*.035,.75);MAR.position.set(2.05,4.15,-7);MAR.scale.setScalar(1.75);MAR.rotation.set(.3,.8+t*.03,.25);BE.visible=true;
 path(u,[[0,[-2.5,.15,6.6],[-.45,.15,1.4],50,-.24],[.35,[-1.25,.75,3.5],[.55,1.75,-3.0],50,-.13],[.7,[.05,1.65,.1],[1.45,3.15,-6.4],46,-.02],[1,[.85,2.45,-2.1],[1.95,3.95,-7],44,.08]],0);
 // light runs along the beam, with bright packets
 aFly(SPC,300,.9,t,9,(k,q)=>{const a=q[0]*TA+k*5,r=(.03+.10*q[1])*(1-.4*k);return[mix(-.60,1.66,k)+Math.cos(a)*r,mix(-.73,3.12,k)+Math.sin(a)*r,mix(2.88,-6.1,k),.035+.055*q[2],Math.min(1,k*14)*Math.min(1,(1-k)*10)*.9]});
 for(let i=0;i<5;i++){const k=((t*.8+i/5)%1);for(let j=0;j<5;j++){const m=k-j*.008;if(m>0)ST.get(SPC)[2].put(mix(-.60,1.66,m),mix(-.73,3.12,m),mix(2.88,-6.1,m),.20-.03*j,.7,1.6,2.1,.8*Math.min(1,k*10)*Math.min(1,(1-k)*8))}}return SPC};
// 6: from the shoes upward he comes apart, the specks stream up into the lamp; the pod is left empty
mv[6]=(u,t,d)=>{al(LE,DARK);const T0=.55,T1=3.0,k=clamp((t-T0)/(T1-T0)),cut=mix(-.12,2.52,mix(k,k*k*(3-2*k),.5)),gone=t>=T1,fl=PU(T1+.12,.13,t);mood(.30,.20);PE.set(0,null,1.0+.55*aS(T0,T1,t)+1.0*fl-.75*aS(T1+.2,d,t));lk(1.0,.62,1.16,.42);aMR();MO.paint({smile:1},'e3');
 const o=(r,a,h)=>[Math.sin(a)*r,h,-1.72+Math.cos(a)*r];path(u,[[0,o(3.2,-.50,1.75),[0,1.50,-1.72],41],[.32,o(2.95,-.24,1.35),[0,1.50,-1.72],43],[.70,o(2.95,.10,1.25),[0,1.58,-1.72],46],[1,o(3.35,.36,1.75),[0,1.30,-1.72],47]]);
 const s=aS(T0,T0+.45,t),f=aS(1.1,1.6,t),hy=aS(1.0,1.45,t);
 if(!gone)put(E,0,'tele',0,.31,-1.72,{look:-.12+.15*Math.sin(t*2.3),gx:mix(0,.5*Math.sin(t*3),f),gy:mix(.1,-.9,s)*(1-aS(1.75,2.1,t))+.5*aS(1.75,2.1,t),oh:.25+.75*s,browUp:.4+.6*s,brow:-.6*s,open:1+.3*s,fear:.7*s,pale:.3*f,tilt:.03*Math.sin(t*17)*s*(1-f),L:[mix(-.31,-.40,hy),mix(.66,.98,hy),0,undefined,0],R:[mix(.31,.45,hy),mix(.66,1.18,hy)+.02*Math.sin(t*14)*hy,0,undefined,0]},{cut:t<T0?99:cut,sg:-1,sh:cut>.1?0:1});
 // every speck leaves from the height the edge had when it was born, and spirals up to the lamp
 const cAt=b=>{const m=clamp((b-T0)/(T1-T0));return mix(-.12,2.52,mix(m,m*m*(3-2*m),.5))+.31};
 aFly(E,400,.95,t,8,(q,r,b)=>{if(b<T0||b>T1)return null;const y0=cAt(b)+(r[1]-.35)*.2,sp=y0<.85?.16:y0<1.55?.27:.32,X=(r[0]*2-1)*sp,e=q*q,y=mix(y0,2.66,mix(q,e,.6)),a=q*2.6*(r[2]-.3),m=1-.55*e,Z=.16*(r[1]-.5);return y<.33?null:[(X*Math.cos(a)+Z*Math.sin(a))*m,y,-1.60+(Z*Math.cos(a)-X*Math.sin(a))*m,.014+.024*r[2],Math.min(1,q*12)*(1-e*.75)]});
 {const P0=ST.get(E)[2],r=RNG(77);for(let i=0;i<46;i++){const a=r()*TA,h=r(),b=T1-.25+r()*.45,sz=r(),e=t-b;if(e<0)continue;const y=.335+(.5+1.5*h)*Math.exp(-e*(1.5+sz)),l=Math.min(1,e*8)*(.55+.45*Math.sin(t*5+i))*Math.max(0,1-e/1.7);if(l>0)P0.put(Math.cos(a)*(.08+.3*h)+.04*Math.sin(t*2+i),y,-1.72+Math.sin(a)*.25,.014+.018*sz,.35,1.5,2.0,l)}}
 return E};
