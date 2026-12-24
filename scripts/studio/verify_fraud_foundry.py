#!/usr/bin/env python3
"""Test the standalone exhibit with true browser touch, software rendering and fallback."""
import argparse,http.server,threading,functools,json,statistics,pathlib
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--root',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[2]);ap.add_argument('--out',type=pathlib.Path,default=pathlib.Path('/tmp/fraud-foundry-review'));ap.add_argument('--chrome',default='/opt/google/chrome/chrome');args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(args.root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_address[1]}/fraud-foundry.html?debug'
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']
def visible(p,s):return p.locator(s).is_visible()
def wait_mode(p,m):p.wait_for_function(f"__foundry.state.mode==='{m}'",timeout=22000)
def state(p):return p.evaluate('__foundry.state')
def activate(p,s,mobile):p.locator(s).tap() if mobile else p.locator(s).click()
def shot(p,name):p.screenshot(path=str(args.out/(name+'.png')))
def layout(p):
 return p.evaluate("""()=>{const scene=document.querySelector('.scene').getBoundingClientRect(),r=document.getElementById('run').getBoundingClientRect(),btns=[...document.querySelectorAll('.station')].map(e=>{const x=e.getBoundingClientRect();return [x.left,x.top,x.right,x.bottom]});let overlaps=[];for(let i=0;i<btns.length;i++)for(let j=i+1;j<btns.length;j++){const a=btns[i],b=btns[j];if(a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])overlaps.push([i,j]);}return {horizontalOverflow:document.documentElement.scrollWidth>innerWidth,scene:[scene.left,scene.top,scene.right,scene.bottom],cta:[r.left,r.top,r.right,r.bottom],ctaVisible:r.top>=0&&r.bottom<=innerHeight,visibleWorldWhenCTA:r.top-scene.bottom<150,buttonOverlaps:overlaps,stationOut:btns.filter(r=>r[0]<scene.left||r[1]<scene.top||r[2]>scene.right||r[3]>scene.bottom),stats:__foundry.stats}}""")
snapshot=json.loads((args.root/'data/fraud-snapshot.json').read_text())
day={x['scorer']:x for x in snapshot['compare_day_one']}
assert day['rules']['caught']==52 and day['model']['caught']==110
assert day['model']['fraud']==111 and day['model']['legit']==1964
assert day['rules']['flagged']-day['rules']['caught']==0 and day['model']['flagged']-day['model']['caught']==25
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=flags)
 for name,w,h in [('small',320,568),('phone-browser',390,710),('phone-full',390,844),('desktop',1280,800)]:
  mobile=w<760;ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=3 if mobile else 1,has_touch=mobile,is_mobile=mobile)
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url,wait_until='networkidle');p.wait_for_function("document.querySelector('.scene.webgl')",timeout=15000);p.wait_for_timeout(350)
  d=layout(p);assert not d['horizontalOverflow'] and not d['buttonOverlaps'] and not d['stationOut'],d
  assert d['visibleWorldWhenCTA'] and d['stats']['calls']<=25 and d['stats']['triangles']<=10000,d
  assert d['ctaVisible'],d
  shot(p,name+'-arrival')
  n=p.evaluate('__foundry.stats.draws');p.wait_for_timeout(1000);assert p.evaluate('__foundry.stats.draws')==n;d['idleRedraws']=0
  activate(p,'.station[data-station="2"]',mobile);assert 'ledger' in p.locator('#stage-title').inner_text().lower();assert state(p)['index']==-1 and p.locator('#scene-model').inner_text()=='—'
  activate(p,'#run',mobile);p.wait_for_function('__foundry.state.index===1',timeout=15000);activate(p,'#run',mobile);wait_mode(p,'paused')
  n=p.evaluate('__foundry.stats.draws');p.wait_for_timeout(450);assert p.evaluate('__foundry.stats.draws')==n;assert p.locator('#scene-rules').inner_text()=='PASS'
  activate(p,'.station[data-station="3"]',mobile);assert p.locator('#scene-model').inner_text()=='—'
  activate(p,'#run',mobile);wait_mode(p,'await')
  assert p.locator('#scene-model').inner_text()=='FLAG' and not visible(p,'#verdict')
  shot(p,name+'-await')
  activate(p,'#run',mobile);wait_mode(p,'revealed');assert p.locator('#verdict-title').inner_text()=='The rules missed it.'
  assert 'fictional fraud' in p.locator('#scene-state').inner_text().lower()
  shot(p,name+'-reveal')
  # Next example is a true normal run: sample every rAF for a measured software-render cadence.
  activate(p,'#run',mobile)
  assert state(p)['sample']==1
  perf=p.evaluate("""()=>new Promise(resolve=>{let a=[],last=0,start=performance.now();requestAnimationFrame(function f(t){if(last)a.push(t-last);last=t;if(__foundry.state.mode==='playing')requestAnimationFrame(f);else resolve({a,ms:performance.now()-start,stats:__foundry.stats})})})""")
  wait_mode(p,'await');assert p.locator('#scene-model').inner_text()=='PASS';activate(p,'#run',mobile)
  assert p.locator('#verdict-title').inner_text()=='A good order passed both.'
  activate(p,'#run',mobile);assert state(p)['sample']==2;activate(p,'#secondary',mobile);wait_mode(p,'await');activate(p,'#run',mobile);assert p.locator('#verdict-title').inner_text()=='The model raised a false alarm.'
  assert '3 of 3 explored' in p.locator('#sample-legend').inner_text()
  assert p.locator('#scene-rules').inner_text()=='PASS' and p.locator('#scene-model').inner_text()=='FLAG'
  xs=sorted(perf['a']);d['frame']={'hz':round(1000/statistics.mean(xs),1),'p95_ms':round(xs[int((len(xs)-1)*.95)],1),'samples':len(xs),'draws':perf['stats']['draws'],'calls':perf['stats']['calls'],'triangles':perf['stats']['triangles']}
  activate(p,'#reset',mobile);wait_mode(p,'idle');assert not visible(p,'#verdict') and not visible(p,'#scene-outcomes');assert '3 of 3 explored' in p.locator('#sample-legend').inner_text()
  assert perf['stats']['peakCalls']<=25 and perf['stats']['peakTriangles']<=10000,perf['stats']
  d['frame']['peakCalls']=perf['stats']['peakCalls'];d['frame']['peakTriangles']=perf['stats']['peakTriangles']
  assert not errors,errors;d['errors']=errors;report[name]=d;ctx.close();print(name,json.dumps(d),flush=True)
  (args.out/'verified.json').write_text(json.dumps(report,indent=2))
 b.close()
 # No WebGL + reduced motion. UI and model comparison remain usable.
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=['--disable-webgl','--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':710},has_touch=True,is_mobile=True,reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url,wait_until='networkidle');p.wait_for_function("__foundry.stats.renderer==='SVG'");p.wait_for_timeout(500)
 assert visible(p,'#fallback');activate(p,'#run',True);wait_mode(p,'step')
 for _ in range(4):activate(p,'#run',True)
 wait_mode(p,'await');activate(p,'#run',True);wait_mode(p,'revealed');assert p.locator('#verdict-title').inner_text()=='The rules missed it.'
 shot(p,'fallback-reduced');assert not errors,errors;report['fallback-reduced']={'renderer':p.evaluate('__foundry.stats.renderer'),'mode':state(p)['mode'],'errors':errors};c.close()
 for reduced in ['reduce','no-preference']:
  c=b.new_context(viewport={'width':390,'height':710},reduced_motion=reduced);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url,wait_until='networkidle')
  p.wait_for_function("__foundry.stats.renderer==='SVG'")
  p.locator('.station[data-station="2"]').focus();p.keyboard.press('Enter');assert 'ledger' in p.locator('#stage-title').inner_text().lower()
  p.locator('#run').focus();p.keyboard.press('Enter')
  if reduced=='reduce':
   for _ in range(4):p.keyboard.press('Enter')
  else:wait_mode(p,'await')
  wait_mode(p,'await');p.locator('#run').focus();p.keyboard.press('Enter');assert p.locator('#verdict-title').inner_text()=='The rules missed it.' and not errors
  report['keyboard-'+reduced]={'renderer':'SVG','errors':errors};c.close()
 b.close()
 (args.out/'verified.json').write_text(json.dumps(report,indent=2))
 print('PASS',flush=True)
