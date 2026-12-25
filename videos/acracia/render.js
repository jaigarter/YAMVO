const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const V=process.argv[2];(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(0);const u=`http://127.0.0.1:${sv.address().port}/index.html?v=${V}`;
const stills=process.argv.slice(3).map(Number),b=await chromium.launch(),dir=stills.length?'still':'fr_'+V;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(u);const D=await p.evaluate(()=>init());return[p,D]};
if(stills.length){const[p]=await mk();for(const t of stills)fs.writeFileSync(`still/${t.toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(await p.evaluate(t=>shot(t),t),'base64'))}
else{let i=0;await Promise.all([0,1,2,3].map(async()=>{const[p,D]=await mk(),N=Math.round(D*30);while(i<N){const k=i++;fs.writeFileSync(`${dir}/${String(k).padStart(5,'0')}.jpg`,Buffer.from(await p.evaluate(t=>shot(t),k/30),'base64'))}}));console.log('frames',i)}
await b.close();sv.close()})()
