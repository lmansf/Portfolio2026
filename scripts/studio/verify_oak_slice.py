from pathlib import Path
import sys,threading,functools,http.server,json,re,math,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];out=Path(os.environ.get('OAK_QA_OUT','/tmp/wren-hollow-qa'));out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_address[1]}';result={}
def step(pg,n=120):pg.evaluate('(n)=>__world.step(n)',n)
def count(pg):
 pg.wait_for_timeout(550);step(pg,1);s=pg.locator('.tw-stats').inner_text();m=re.search(r'calls\s+(\d+)\s+tris\s+([\d.]+)k',s);return {'calls':int(m[1]),'tris':int(float(m[2])*1000)}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/opt/google/chrome/chrome'),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage'])
 for mode,query,mobile,reduced in [('baseline','&oak=classic',True,False),('slice','',True,False),('slice-v2','&layout=v2',True,False),('desktop','',False,False),('reduced','',True,True)]:
  if len(sys.argv)>1 and mode not in sys.argv[1:]:continue
  c=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':800},device_scale_factor=1,has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if reduced else 'no-preference');c.add_init_script("localStorage.setItem('lm-world-tips','done')");pg=c.new_page();err=[];pg.on('pageerror',lambda x:err.append(str(x)))
  pg.goto(base+'/world.html?debug&stepped&stats'+query,wait_until='domcontentloaded',timeout=120000);pg.wait_for_function('window.__world && document.documentElement.classList.contains("world-ready")',timeout=120000);pg.wait_for_function('!document.querySelector("#tw-loading")',timeout=120000);step(pg,30)
  d={'views':{},'routes':[],'errors':err};result[mode]=d
  d['geometry']=pg.evaluate('''()=>{const w=__world,oak=w.isles[3],g=oak.userData.dress.getObjectByName('OakVerticalSlice');return {isles:w.isles.map((g,i)=>({id:g.userData.def.id,pos:g.userData.def.pos,r:g.userData.def.r,perch:g.userData.perch.toArray(),colliders:w.colliders[i]})),rings:w.ex.list.map(e=>{const g=w.ground(e.world.x,e.world.z);return {id:e.id,at:e.at,standable:!!g&&!g.blocked}}),bridges:w.skyBridges.map(c=>{let a=[];for(let i=0;i<=40;i++){const p=c.curve.getPoint(i/40),q=w.ground(p.x,p.z);a.push(!!q&&!q.blocked)}return {a:c.ia,b:c.ib,ok:a.filter(Boolean).length,total:a.length}}),triangleCounts:g?g.children.map(o=>({name:o.name,tris:(()=>{let t=0;o.traverse(m=>{if(m.isMesh&&m.geometry)t+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3});return t})()})):[]}}''')
  if not reduced:
   for i in ([0,1,2,3,4] if mode in ('baseline','slice') else [3]):
    pg.locator('.tw-stops ol button').nth(i).click();step(pg,250);d['views']['walk-'+str(i)]=count(pg)
  else:pg.locator('.tw-stops ol button').nth(3).tap();step(pg,5)
  if mode not in ('baseline',):
   pg.locator('.tw-stops ol button').nth(3).click();step(pg,250)
   for yaw in ([-1.05,-.65,0,.5,.95] if mode=='slice' else [-.65]):
    pg.evaluate('(a)=>{const w=__world,g=w.isles[3];w.owl.position.copy(g.localToWorld(g.userData.perch.clone()));w.look(a,.52);w.zoom(1);w.step(35)}',yaw);d['views'][f'arrival-{yaw}']=count(pg) if not reduced else {};pg.screenshot(path=str(out/f'{mode}-yaw{yaw}.png'))
   # Every ordered project-to-project walk, plus a walk after entering the tree.
   allids=['owl-park','crow-game','patch-board'];
   for start in (['perch']+allids+['hollow'] if mode=='slice' else ['perch']):
    for end in allids:
     if start==end:continue
     v=pg.evaluate('''([start,end])=>{const w=__world,g=w.isles[3],e=w.ex.list.find(e=>e.id===end);let p=start==='perch'?g.localToWorld(g.userData.perch.clone()):start==='hollow'?g.localToWorld(new w.THREE.Vector3(0,.03,-.2)):w.ex.list.find(e=>e.id===start).world.clone();w.ex.close();w.owl.position.copy(p);w.walkToExhibit(e);w.step(550);return {start,end,opened:w.ex.openEx?.id||null,dist:w.owl.position.distanceTo(e.world),route:w.state.route,pending:w.state.pending}}''',[start,end]);d['routes'].append(v);pg.evaluate('()=>{__world.ex.close();__world.step(10)}')
     if start=='perch':
      pg.wait_for_timeout(300);d['views']['station-'+end]=count(pg) if not reduced else {};pg.screenshot(path=str(out/f'{mode}-station-{end}.png'))
   # Approach lane from the bridge endpoint. Check continuity against colliders.
   d['bridgeLane']=pg.evaluate('''()=>{const w=__world,c=w.skyBridges.find(c=>c.ia===2&&c.ib===3),end=c.curve.getPoint(1),g=w.isles[3],loop=g.localToWorld(new w.THREE.Vector3(-3.28,0,1.65)),all=[],bad=[];for(const [a,b] of [[c.curve.getPoint(.9),end],[end,loop]]){const len=a.distanceTo(b),n=Math.ceil(len/.035);let prev=a;for(let i=0;i<=n;i++){const p=a.clone().lerp(b,i/n),r=w.ground(p.x,p.z,prev.x,prev.z);if(!r||r.blocked)bad.push({p:p.toArray(),r});all.push(!!r&&!r.blocked);prev=p}}return {ok:all.filter(Boolean).length,total:all.length,bad:bad.slice(0,4)}}''')
   if not reduced:
    pg.evaluate('''()=>{const w=__world,c=w.skyBridges.find(c=>c.ia===2&&c.ib===3),p=c.curve.getPoint(.78);w.owl.position.copy(p);w.look(-1.03,.48);w.zoom(.9);w.step(30)}''');d['views']['bridge']=count(pg);pg.screenshot(path=str(out/f'{mode}-bridge.png'))
  if not reduced:
   pg.locator('.tw-mapbtn').click();step(pg,140);d['views']['map']=count(pg);pg.screenshot(path=str(out/f'{mode}-final-map.png'))
   d['map']=pg.evaluate('''()=>({fit:document.querySelector('.tw').dataset.mapfit,labels:[...document.querySelectorAll('.tw-labels>*')].filter(x=>+x.style.opacity>.3).map(x=>({text:x.textContent,rect:x.getBoundingClientRect().toJSON()}))})''')
  print(mode,'views',d['views'],'routes',d['routes'],'bridgeLane',d.get('bridgeLane'),'errors',err,flush=True);(out/'gates.json').write_text(json.dumps(result,indent=2));c.close()
 b.close()
srv.shutdown()
# Enforce the pinned objective gates (software callback cadence is not a claim
# about physical phone FPS). The JSON includes raw evidence for independent review.
failures=[]
for mode,d in result.items():
 if d['errors']:failures.append(f'{mode}: page errors')
 if not all(r['standable'] for r in d['geometry']['rings']) or len(d['geometry']['rings'])!=23:failures.append(f'{mode}: non-standable exhibit')
 if not all(b['ok']==b['total'] for b in d['geometry']['bridges']):failures.append(f'{mode}: bridge gap')
 if 'bridgeLane' in d and d['bridgeLane']['ok']!=d['bridgeLane']['total']:failures.append(f'{mode}: bridge approach collision')
 if not all(r['opened']==r['end'] for r in d['routes']):failures.append(f'{mode}: exhibit routing')
 if mode in ('slice','slice-v2','baseline'):
  for v,m in d['views'].items():
   cap=(300,200000) if v=='map' else (180,120000)
   if m['calls']>cap[0] or m['tris']>cap[1]:failures.append(f'{mode}: {v} exceeds cap {m}')
  labels=d['map']['labels'];rects=[l['rect'] for l in labels]
  if len(labels)!=5 or any(r['left']<0 or r['right']>390 or r['top']<0 or r['bottom']>844 for r in rects):failures.append(f'{mode}: map clipping')
  if any(a['left']<b['right'] and b['left']<a['right'] and a['top']<b['bottom'] and b['top']<a['bottom'] for i,a in enumerate(rects) for b in rects[i+1:]):failures.append(f'{mode}: overlapping map labels')
if 'baseline' in result and 'slice' in result:
 a=result['baseline']['geometry']['isles'];b=result['slice']['geometry']['isles']
 if any(x!=y for x,y in zip(a,b) if x['id']!='oak'):failures.append('other island geometry changed')
print('FAIL: '+ '; '.join(failures) if failures else 'PASS: objective island gates',flush=True)
if failures:raise SystemExit(1)
