// render.js <dir> <scale> <worker> <frames> : draws chunks of 12 frames that nobody has taken yet, leaves after 8 chunks so that memory is freed (render.sh starts it again)
// FR="1281 1282" : only these frames, drawn anew.  FR=poster : only the poster, <dir>/poster.jpg
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const [,,dir,sc,k,N]=process.argv,E=process.env;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(__dirname,'www',path.normalize('/'+(u==='/'?'index.html':u)));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.png':'image/png','.gltf':'model/gltf+json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,'127.0.0.1',async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.goto(`http://127.0.0.1:${srv.address().port}/?s=${sc}&o=${E.OS||1}&n=${E.NS||1}`);await p.waitForFunction(()=>window.ready&&window.film,null,{timeout:240000});
const save=async(f,i)=>{const d=await p.evaluate(([t,q])=>t<0?poster(q):film(t,q),[i<0?-1:i/30,+(E.Q||.94)]);
 // when memory runs out the graphics process dies and every later frame is black: throw this frame away and stop
 if(!await p.evaluate(()=>glOK())){console.log('GLLOST',k,i);process.exit(3)}fs.writeFileSync(f+'.t',Buffer.from(d,'base64'));fs.renameSync(f+'.t',f)},nm=i=>`${dir}/${String(i).padStart(5,'0')}.jpg`;
if(E.FR==='poster')await save(`${dir}/poster.jpg`,-1);else if(E.FR)for(const i of E.FR.trim().split(/\s+/).map(Number))await save(nm(i),i);
else{let did=0;for(let c=0;c*12<N&&did<8;c++){try{fs.mkdirSync(`${dir}/lk_${c}`)}catch{continue}did++;for(let i=c*12;i<Math.min(N,c*12+12);i++)if(!fs.existsSync(nm(i)))await save(nm(i),i)}console.log(did?'MORE':'NONE',k)}
await b.close();srv.close()});
