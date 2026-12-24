const {chromium}=require(process.env.PLAYWRIGHT_NODE || 'playwright');
const http=require('http'), fs=require('fs'), path=require('path'), assert=require('assert/strict');
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.glb':'model/gltf-binary','.svg':'image/svg+xml'};
// Usage: node scripts/studio/verify_desktop_loader.cjs MODE BASELINE_CHECKOUT
// MODE = quick | real | repeat | compact | hd; set PLAYWRIGHT_NODE and CHROME_BIN when needed.
const base=process.argv[3] && path.resolve(process.argv[3]),candidate=path.resolve(__dirname,'../..');
if(!base || !fs.existsSync(path.join(base,'world.html'))) throw Error('Provide baseline checkout as the second argument');
async function server(root){return new Promise(resolve=>{const s=http.createServer((req,res)=>{const pathname=decodeURI(new URL(req.url,'http://local').pathname);const file=path.join(root,pathname==='/world'?'/world.html':pathname);if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;res.end();return;}res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});s.listen(0,'127.0.0.1',()=>resolve(s));})}
const profiles={
 desk2x:{viewport:{width:1440,height:900},deviceScaleFactor:2},
 laptop:{viewport:{width:1280,height:800},deviceScaleFactor:1},
 hd:{viewport:{width:1920,height:1080},deviceScaleFactor:1},
 compact:{viewport:{width:1024,height:600},deviceScaleFactor:1},
 phone:{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}
};
function sum(g){if(!g.length)return null;let s=[...g].sort((a,b)=>a-b);return {n:s.length,hz:+(1000/(g.reduce((a,b)=>a+b,0)/g.length)).toFixed(1),p95:+s[Math.floor(.95*(s.length-1))].toFixed(1),worst:+s.at(-1).toFixed(1),over50:g.filter(x=>x>50).length,over100:g.filter(x=>x>100).length};}
const hold='setTimeout(()=>{const t=performance.now();window.__blockStart=performance.timeOrigin+t;while(performance.now()-t<1500){}window.__blockEnd=performance.timeOrigin+performance.now()},2300);setTimeout(()=>{document.documentElement.classList.add("world-ready");window.__twFinishLoad()},8000);';
async function run(b,version,profileName,mode,iteration){
 const root=version==='base'?base:candidate,s=await server(root),url='http://127.0.0.1:'+s.address().port+'/world?loader_stats'+(mode==='fallback'?'&loader_main':mode==='snapshot'?'&loader_t=3.6':'');
 const c=await b.newContext({...profiles[profileName],reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],sprites=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(/bot_.*webp/.test(r.url()))sprites.push([r.url().split('/').pop(),r.status()])});
 if(mode!=='real')await p.route('**/assets/world/world.min.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:hold}));
 try{
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 if(['controlled','real','fallback'].includes(mode))await p.waitForFunction(m=>document.querySelector('#tw-loading')?.dataset.crewRenderer===m,mode==='fallback'?'main':'worker',{timeout:20000});
 if(mode==='snapshot')await p.waitForTimeout(1200);
 const sizes=await p.evaluate(()=>{const b=document.querySelector('.crew-scene').getBoundingClientRect(),c=document.querySelector('#crew-canvas'),f=document.querySelector('.crew-foot').getBoundingClientRect(),h=document.querySelector('.crew-header').getBoundingClientRect(),root=document.querySelector('#tw-loading');return {viewport:[innerWidth,innerHeight],scene:[b.x,b.y,b.width,b.height],buffer:[c.width,c.height],footer:[f.x,f.y,f.width,f.height],header:[h.x,h.y,h.width,h.height],overflow:[root.scrollWidth,root.scrollHeight],pointer:matchMedia('(pointer:fine)').matches};});
 if(mode==='snapshot'){
  if(profileName==='phone') assert(sizes.buffer[0]===550 && sizes.buffer[1]===600);
  if(version==='candidate'||profileName!=='compact') assert(sizes.scene[0]>=0 && sizes.scene[1]>=0 && sizes.footer[1]+sizes.footer[3]<=sizes.viewport[1]+1,JSON.stringify(sizes));
  await p.locator('.crew-scene').screenshot({path:'/tmp/desktop-loader-'+profileName+'-'+version+'.png'});
  console.log(JSON.stringify({version,profileName,mode,sizes,sprites,errors}));
  assert(!errors.length);return {version,profileName,mode,sizes,sprites,errors};
 }
 await p.waitForFunction(()=>!document.querySelector('#tw-loading'),null,{timeout:120000});
 const d=await p.evaluate(()=>({stats:window.__crewWorkerStats||[],a:window.__blockStart,b:window.__blockEnd,world:document.documentElement.classList.contains('world-ready'),opaque:window.__twLoaderOpaque,readyMS:performance.now()}));
 const gaps=d.stats.flatMap(s=>s.gaps||[]),blocked=d.stats.filter(s=>s.at>=d.a&&s.at<=d.b);
 const phases=[...new Set(d.stats.map(s=>s.phase))];
 const result={version,profileName,mode,iteration,sizes,frames:sum(gaps),byPhase:Object.fromEntries(phases.map(ph=>[ph,sum(d.stats.filter(s=>s.phase===ph).flatMap(s=>s.gaps||[]))])),blocked:blocked.length,phases,sprites,world:d.world,opaque:d.opaque,readyMS:d.readyMS,errors};
 console.log(JSON.stringify(result));
 if(version==='candidate'||profileName!=='compact') assert(sizes.scene[0]>=0 && sizes.scene[1]>=0 && sizes.footer[1]+sizes.footer[3]<=sizes.viewport[1]+1,JSON.stringify(sizes));
 if(version==='candidate'&&profileName==='desk2x')assert(sizes.scene[2]>1300 && sizes.buffer[0]===960 && sizes.buffer[1]===440);
 assert(d.world&&!d.opaque&&!errors.length);
 if(mode==='controlled'){assert(blocked.length>=2&&phases.includes('patrol')&&phases.includes('departing'));assert(sprites.length>=3&&sprites.every(r=>r[1]===200))}
 if(mode==='real'){assert.equal(await p.locator('.tw-stops ol button').count(),5);await p.locator('.tw-stops ol button').nth(1).click({timeout:30000});await p.waitForFunction(()=>document.querySelector('.tw')?.classList.contains('ai-island'),null,{timeout:30000});assert(!errors.length);console.log('real AI arrival passed',version,profileName)}
 return result;
 }finally{await c.close();await new Promise(r=>s.close(r));}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN || '/opt/google/chrome/chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage']});
 const results=[],mode=process.argv[2]||'quick';let tasks=[];
 if(mode==='quick'){for(const pf of ['desk2x','phone','hd'])for(const v of ['base','candidate'])tasks.push([v,pf,'controlled',0]);for(const pf of ['desk2x','phone','hd','compact'])for(const v of ['base','candidate'])tasks.push([v,pf,'snapshot',0]);tasks.push(['candidate','desk2x','fallback',0],['candidate','desk2x','reduced',0]);}
 if(mode==='hd'){for(const v of ['candidate','base','candidate'])tasks.push([v,'hd','controlled',1]);for(const v of ['base','candidate'])tasks.push([v,'hd','snapshot',1]);}
 if(mode==='compact'){tasks.push(['candidate','compact','snapshot',0],['candidate','desk2x','fallback',0],['candidate','desk2x','reduced',0]);}
 if(mode==='real'){for(const pf of ['desk2x','phone'])for(const v of ['candidate','base'])tasks.push([v,pf,'real',0]);}
 if(mode==='repeat'){for(const pf of ['desk2x','laptop'])for(const v of ['candidate','base','base','candidate'])tasks.push([v,pf,'controlled',1]);}
 try{for(const task of tasks){results.push(await run(b,...task));fs.writeFileSync('/tmp/desktop-loader-'+mode+'.json',JSON.stringify(results,null,2));}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)})
