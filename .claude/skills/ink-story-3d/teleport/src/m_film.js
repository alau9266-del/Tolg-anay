// ================= the film: hook, subscribe scene, timing, captions
const FM=FILMDATA;for(const[n,a,b]of FM.shots)if(n===0||n===2)DUR[n]=b-a;
// 0: hook. he is smiling and waving while the machine takes him apart again and again; then he drinks his coffee, he has no idea
const HKP=[{smile:1.1,L:[-.30,.66],R:[.46,1.24,1,undefined,0]},{smile:1,look:-.15,L:[-.46,1.20,1,undefined,0],R:[.30,.66]},{smile:1.1,joy:1,L:[-.42,1.36,1,undefined,0],R:[.42,1.36,1,undefined,0]},{smile:1,look:.1,L:[-.30,.66],R:[.44,1.10,1,undefined,0]}];
mv[0]=(u,t,d)=>{const E1=2.36,k=clamp(t/E1),ph=2*k,i=Math.min(1,Math.floor(ph)),f=ph-i,on=t<E1,sf=ss(E1-.1,E1+.35,t);al(LE,on?DARK:DAYL,[0,1,0],on?[-.3,1,.8]:[-.45,1,.75]);const fl=Math.exp(-Math.pow((on?f-.03:t-E1)/(on?.07:.05),2));mood(mix(.16,1,sf),mix(.16,.55,sf));PE.set(0,on?clamp(mix(-.12,2.5,clamp((f-.20)/.66))+.31,.40,2.52):null,1.15+1.2*fl,on?0xff3a20:undefined);lk(mix(1.02,.90,sf),.62,1.18,.42);
 MO.g.position.set(3.2,2.5,-3.9);MO.g.rotation.y=-.3;MO.paint({smile:1},'e3');
 const o=(r,a,h)=>[Math.sin(a)*r,h,-1.72+Math.cos(a)*r];path(u,[[0,o(5.4,-.55,.95),[0,1.95,-1.72],46,.07],[.32,o(4.1,-.12,1.5),[0,1.62,-1.72],44,.0],[.62,o(3.2,.26,1.9),[.02,1.62,-1.72],42,-.02],[1,o(2.35,.05,1.88),[.05,1.70,-1.72],40,0]]);
 if(on){const g=clamp((f-.20)/.66),c=mix(-.12,2.5,g),p={...HKP[i*2],open:1,browUp:.5,mouth:i?.5:.2,gx:0};p.R=[...p.R];p.L=[...p.L];if(p.R[2])p.R[0]+=.05*Math.sin(t*20);if(p.L[2])p.L[0]+=.05*Math.sin(t*20);if(g<.99)put(E,0,'tele',0,.31,-1.72,p,{cut:f<.20?99:c,sg:-1});
  const P0=ST.get(E)[2],r=RNG(30+i);for(let q=0;q<230;q++){const b0=r(),b=t-(i+.20+.66*b0)*E1/2,a=(r()*2-1)*.32,z=r(),v=r();if(b<0||b>.60)continue;const y=mix(-.12,2.5,b0)+.31,w=b/.60;P0.put(a*(1-.4*w),Math.min(2.62,y+w*(.5+.8*v)),-1.60+.12*z,.018+.028*v,.35,1.5,2.0,1-w)}}
 else{const g=EZ(E1+.12,E1+.55,t),s=EZ(E1+.62,E1+.92,t)*(1-EZ(d-.32,d-.05,t)),H=[mix(.31,mix(.27,.17,s),g),mix(.66,mix(1.12,1.22,s),g)],J=[0,.31,-1.72];put(E,0,'tele',...J,{look:.10*Math.sin((t-E1)*2.2),smile:1.1,browUp:.35,joy:s>.5?1:0,gx:.1,gy:-.1,mouth:0,L:[-.30,.66],R:[H[0],H[1],1,undefined,0]});if(g>.02)at3(CU,(q=>[q[0],q[1],q[2]])(wR(J,0,[H[0]+.02,H[1]+.10],.13)),1.35*clamp(g*3),[0,-.4,-.35*s])}
 return E};
// 2: he asks for the subscription himself, lips follow the recorded line
mv[2]=(u,t,d)=>{al(LE,DAYL);PE.set(.92);lk(.92,.60,1.12);MO.g.position.set(-3.1,2.5,-3.6);MO.g.rotation.y=.42;MO.paint({smile:1},'e3');
 path(u,[[0,[-.55,1.75,3.35],[.30,1.42,0],41,-.02],[.5,[.25,1.52,3.55],[.35,1.33,0],40],[1,[1.05,1.38,3.85],[.37,1.24,0],40,.015]]);
 const m=FM.env[Math.min(FM.env.length-1,Math.floor(t*30+.01))]||0,pt=EZ(.95,1.25,t),w=1-pt;put(E,0,'tele',.38,0,.2,{look:.05*Math.sin(t*3),smile:1.1,mouth:m,browUp:.35+.35*m,gx:0,gy:-.35*pt,nod:.02*Math.sin(t*9)*m,hop:.03*Math.abs(Math.sin(t*6.3))*w,L:[mix(-.32,-.40,pt),mix(.72,.98,pt)+.02*Math.sin(t*8),1,undefined,0],R:[mix(.48,.34,pt)+.06*Math.sin(t*13)*w,mix(1.28,.92,pt),1,undefined,0]});
 SB.s1=.22;SB.click=1.34;SB.s3=d+.02;subscribe(t);return E};
let CY=0;
const CAL={0:[.80,.42],1:[.80,.5],2:[.7,.5],3:[.60,.45],4:[.55,.45],5:[.30,.6],6:[.55,.45],7:[.55,.45],8:[.6,.42],9:[.95,.4],10:[1,.36],11:[.7,.32],12:[1,.36],13:[.92,.45],14:[.95,.4],15:[.42,.3],16:[.45,.42],17:[.6,.6],18:[.97,.5]},ZOOM={0:1.12,3:1.42,4:1.62,6:1.62,7:1.75,8:1.12,14:1.10,15:1.12};
const PLACE={0:'E',1:'E',3:'E',4:'E',6:'E',7:'M',8:'M',9:'M',10:'M',11:'E',12:'E',13:'E',14:'E',15:'E',16:'E',17:'E',18:'E'};
const pillAt=(s,x,y,h,bg,fg,k=1,pl)=>{if(k<=0)return;og.save();og.translate(x,y);og.scale(k,k);og.font=`900 ${h*.56}px MO`;og.textBaseline='middle';og.textAlign='left';const tw=og.measureText(s).width,q=pl?h*.78:0,w=tw+h*.8+q;og.shadowColor='rgba(8,3,12,.55)';og.shadowBlur=20;og.shadowOffsetY=8;og.fillStyle='#120c16';rr_(-w/2-7,-h/2-7,w+14,h+14,h/2+7);og.fill();og.shadowColor='transparent';og.fillStyle=bg;rr_(-w/2,-h/2,w,h,h/2);og.fill();
 if(pl){og.translate(-w/2+h*.56,0);og.beginPath();og.arc(0,0,h*.31,0,7);og.fillStyle=pl==='E'?'#2f8fe8':'#d9622b';og.fill();og.save();og.clip();og.fillStyle=pl==='E'?'#58c46a':'#a8431b';for(const[a,b,c,d]of[[-.12,-.10,.17,.12],[.14,.12,.14,.10],[-.10,.20,.10,.06]]){og.beginPath();og.ellipse(a*h,b*h,c*h,d*h,.4,0,7);og.fill()}og.restore();og.lineWidth=5;og.strokeStyle='#120c16';og.stroke();og.translate(w/2-h*.56,0)}
 og.fillStyle=fg;og.fillText(s,-tw/2+q/2,h*.03);og.restore()};
const place=(p,k)=>pillAt(p==='E'?'EARTH':'MARS',p==='E'?196:186,150,88,p==='E'?'#e9f5ff':'#ffe3cf','#120c16',k,p);
// a name tag over the head, with a small tail
const tag=(s,at,col,k,dy=0,h=76)=>{if(k<=0)return;let[x,y]=scr(at);y=Math.max(330,y-62+dy);og.font=`900 ${h*.56}px MO`;const w2=og.measureText(s).width/2+h*.55;x=clamp(x,w2,W-w2);og.fillStyle='#120c16';og.beginPath();og.moveTo(x-20*k,y+h*.45*k);og.lineTo(x+20*k,y+h*.45*k);og.lineTo(x,y+(h*.45+30)*k);og.fill();pillAt(s,x,y,h,col,'#fff',k)};
const HDEF={6:[0,.31,-1.72],7:[-.9,.31,-1.92]};let CUR=0;const headTop=i=>{const p=PL[i]||HDEF[CUR]||[0,0,0];return[p[0],p[1]+2.24,p[2]]};
const ORG='#1f8f86',CPY='#d9622b',RED='#d3202a';
const wAt=(w,n=0)=>{const q=FM.words.filter(x=>x[0]===w);return q[n][1]};
const labels=(n,T,a,t)=>{CUR=n;const P=(w,m,d=.25)=>BO(wAt(w,m)-.05,wAt(w,m)+d,T);
 if(PLACE[n]&&n!==0)place(PLACE[n],BO(a,a+.35,T));
 if(n===0){const k=clamp(t/2.36),v=t<2.36?Math.max(1,Math.round(1000*Math.pow(k,2.2))):1000;pillAt('KILLED: '+v.toLocaleString('en-US')+'×',W/2,190,108,RED,'#fff',1+.12*Math.exp(-Math.abs(t-2.36)*9))}
 if(n===4)tag('ORIGINAL',headTop(0),ORG,BO(a+.2,a+.5,T));
 if(n===6){const D0=wAt('destroys')+.1;tag(T<D0+1.15?'ORIGINAL':'DESTROYED',headTop(0),T<D0?ORG:RED,1+.15*Math.exp(-Math.abs(T-D0-1.15)*12))}
 if(n===7)tag('COPY',headTop(0),CPY,P('again,',0));
 if(n===8)tag('COPY',headTop(0),CPY,1,40);
 if(n===14){tag('ORIGINAL',headTop(0),ORG,P('still',0));tag('COPY',[.60,3.14,-.05],CPY,P('waving',0),30);}
 if(n===15)tag('ORIGINAL',headTop(0),ORG,1);
 if(n===18){[1,2,3,4,5,6,7].forEach((i,j)=>{const k=BO(a+.25+j*.22,a+.55+j*.22,T);if(PL[i])tag('#'+[994,999,998,996,997,995,993][j],headTop(i),'#2b6fae',k,i===1?70:26,44)});tag('#1,000',headTop(0),RED,BO(wAt('at',1),wAt('at',1)+.3,T),20,84)}
 if(n===16)pillAt('DESTROY ORIGINAL',W/2,1580,96,RED,'#fff',P('finish',0))};
const cap=(T,y=0)=>{const c=FM.cap.find(c=>T>=c[1]-.02&&T<c[2]-.02);if(c){og.save();og.translate(0,y);text(c[0],1+.10*Math.exp(-(T-c[1]+.02)*16));og.restore()}};
const one=(n,t,z)=>{const b=n*20+(n?0:.4);t=Math.min(DUR[n]-.001,t);U=clamp(t/DUR[n]);uT.value=b+t;MOV=[0,0,b];const g=mv[n];mv[n]=(...z0)=>{c16.g.visible=false;const[c,q]=CAL[n]||[.75,.45];ZM=z||ZOOM[n]||1;const S=g(c+(z0[0]-c)*q,z0[1],z0[2]);ZM=1;return S};for(const k in PL)delete PL[k];frame(n);mv[n]=g;MOV=null;U=null};
const half=canv(W*OS,HH*OS),hg=half.getContext('2d');
window.film=(T,q=.93)=>{let s=FM.shots[FM.shots.length-1];for(const x of FM.shots)if(T>=x[1]-1e-4&&T<x[2]-1e-4){s=x;break}const[n,a,b,o,k]=s;
 if(n===131){// both places at once: the copy is built on Mars, and the original is still standing on Earth
  const m=FM.shots.find(x=>x[0]===13),pg=(T-a)/(b-a);one(7,mix(1.5,3.55,clamp(pg*1.7)),2.0);const A=scr([-.9,1.55,-1.92]),c1=headTop(0),h1=scr(c1);hg.drawImage(acc,0,0);const sl=1-EZ(a,a+.3,T);one(13,m[3]+(T-m[1])*.9,mix(1.9,ZOOM[13]||1,sl));const B=scr([0,1.45,-1.72]),h2=scr(headTop(0));const H2=HH/2;
  const kp=document.createElement('canvas');kp.width=W*OS;kp.height=HH*OS;kp.getContext('2d').drawImage(acc,0,0);const y1=clamp(A[1]-H2*.54,0,HH-H2),y2=clamp(B[1]-H2*.54,0,HH-H2);og.drawImage(kp,0,0,W*OS,HH*OS,0,(H2-y2)*(1-sl),W,HH);og.drawImage(half,0,y1*OS,W*OS,H2*OS,0,-H2*sl,W,H2);og.fillStyle='#120c16';og.fillRect(0,H2-9-H2*sl,W,18);
  const k1=BO(a+.2,a+.5,T);pillAt('MARS',190,150,84,'#ffe3cf','#120c16',k1,'M');pillAt('EARTH',200,H2+95,84,'#e9f5ff','#120c16',k1,'E');pillAt('COPY',W-190,150,84,CPY,'#fff',BO(wAt('sends',1)+.35,wAt('sends',1)+.65,T));pillAt('ORIGINAL',W-235,H2+95,84,ORG,'#fff',BO(wAt('forgets'),wAt('forgets')+.3,T));cap(T,1690-1420);return acc.toDataURL('image/jpeg',q).slice(23)}
 const t=o+(T-a)*k;one(n,t);labels(n,T,a,t);cap(T,n===12?150:0);return acc.toDataURL('image/jpeg',q).slice(23)};
