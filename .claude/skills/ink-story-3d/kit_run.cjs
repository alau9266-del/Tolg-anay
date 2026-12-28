// One runner for the five example kits (the kits are not in this repository, see KITS.md), on this machine's Chromium without a GPU.
//   node kit_run.cjs <kit> <outdir> <size> t[:step] ...     stills        size 1 = 1080x1920, .33 = quick look (dragon, ship, train)
//   node kit_run.cjs <kit> <outdir> <size> from-to[@fps]    frames 00000.jpg ... , resumable: existing frames are skipped
// kit = dragon | ship | train | leopard | city. step = how many techniques are switched on (dragon 0-12, ship and train 0-11).
// KITS=<folder that holds the kit folders dragon, ship, train, leopard, city> (default: kits/ beside this file).
// NODE_PATH or ./node_modules must hold three; no request leaves the machine. N=<n> sub-frames for leopard and city (default 6).
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const [,,kit,out,size='1',...what]=process.argv,root=path.join(path.resolve(process.env.KITS||path.join(__dirname,'kits')),kit),old=kit==='leopard'||kit==='city',S=+size,W=Math.round(1080*S/2)*2,H=Math.round(1920*S/2)*2;
const three=[process.env.THREE,path.join(process.cwd(),'node_modules/three'),path.join(__dirname,'node_modules/three')].find(d=>d&&fs.existsSync(d+'/build/three.module.js'));
if(!three||!fs.existsSync(root))throw Error('usage: see the head of kit_run.cjs; three not found in ./node_modules or $THREE');
const mt={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2'};fs.mkdirSync(out,{recursive:true});
// small sizes: the picture size is a constant in each kit, so it is changed while the file is served
const patch=(u,s)=>{// the city kit as sent stops without its voice file and hides its drawing function
 if(kit==='city'&&u==='/js/audio.js')return s.replace(/export async function loadVoice\(v\) \{.*\}/,"export async function loadVoice(v){const c=new OfflineAudioContext(1,1,SR),r=await fetch(`/audio/voice_${v}.wav`).catch(()=>null);if(!r||!r.ok){const b=c.createBuffer(1,SR*52,SR);b.silent=true;return b}return c.decodeAudioData(await r.arrayBuffer())}");
 if(kit==='city'&&u==='/js/main.js'&&!s.includes('shotPaint'))return s.replace('window.ready = true;','window.shotPaint = paint; window.ready = true;');
 if(S===1||old)return s;if(kit==='dragon'&&u==='/film.js')return s.replace('OW=1080,OH=1920',`OW=${W},OH=${H}`).replace('drawImage(o,0,0,1080,1920',`drawImage(o,0,0,${W},${H}`).replace('window.noText||overlay(','window.noText||(out.setTransform('+W/1080+',0,0,'+W/1080+',0,0),1)&&overlay(').replace('k<1?X:null',`k<1?X*${1080/W}:null`);
 if(u==='/js/main.js')return s.replace('W=1080,H=1920,',`W=${W},H=${H},`).replace('if(!window.noText)drawText(x,t,W,H);',`if(!window.noText){x.save();x.scale(${W/1080},${W/1080});drawText(x,t,1080,1920);x.restore();}`);
 if(u==='/index.html')return s.replace('width="1080" height="1920"',`width="${W}" height="${H}"`);return s};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,path.normalize(u));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});/\.(js|html)$/.test(f)?r.end(patch(u,fs.readFileSync(f,'utf8'))):fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.setDefaultTimeout(600000);
 p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,400)));
 await p.route(/^https:\/\//,r=>{const m=r.request().url().match(/three@[\d.]+\/(.*)$/);if(!m)return r.fulfill({body:'',contentType:'text/css'});r.fulfill({body:fs.readFileSync(path.join(three,m[1])),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}})});
 if(old)await p.route('**/js/main.js',async r=>{const q=await r.fetch();r.fulfill({response:q,body:(await q.text()).replace('paint(7.6, 10);','').replace('paint(film, t, 4);','')})});// skip the heavy first picture
 const base=`http://127.0.0.1:${srv.address().port}/`;await p.goto(base);await p.waitForFunction('window.ready||window.filmReady',null,{timeout:600000});
 const shot=async(t,n)=>{const s=await p.evaluate(async([t,n,old,N])=>{let c;if(old){const f=window.films?films.b:null;f?window.shotPaint(f,t,N):paint(t,N);c=document.querySelector('canvas')}else{if(n!==null&&window.still)still(n,t);else seek(t,n??undefined);c=document.querySelector('canvas')}return c.toDataURL('image/jpeg',.95)},[t,n,old,+(process.env.N||6)]);return Buffer.from(s.split(',')[1],'base64')};
 const save=(f,d)=>{if(d.length<9000*S)console.log('SMALL (black?)',f);fs.writeFileSync(f+'.tmp',d);fs.renameSync(f+'.tmp',f)};
 for(const w of what){const m=w.match(/^([\d.]+)-([\d.]+)(?:@(\d+))?$/);
  if(m){const fps=+(m[3]||30);for(let i=Math.round(m[1]*fps);i<Math.round(m[2]*fps);i++){const f=path.join(out,String(i).padStart(5,'0')+'.jpg');if(!fs.existsSync(f))save(f,await shot(i/fps,null))}}
  else{const [t,n]=w.split(':'),t0=Date.now();save(path.join(out,`${kit}_${t}${n===undefined?'':'_s'+n}.jpg`),await shot(+t,n===undefined?null:+n));console.log(w,((Date.now()-t0)/1000).toFixed(1)+' s')}}
 console.log('DONE');await b.close();srv.close()});
