import sys, json, threading, functools, http.server, statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
root=str(Path(__file__).resolve().parents[2]) if len(sys.argv)<2 else sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_address[1]}/world.html'
def summarize(g):
 if not g:return {}
 return {'frames':len(g),'p95':round(sorted(g)[int(.95*(len(g)-1))],1),'max':round(max(g),1)}
with sync_playwright() as p:
 import os
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/opt/google/chrome/chrome'),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage'])
 for mode in (sys.argv[2:] or ['worker','fallback','worker-failure','reduced','real']):
  c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True,reduced_motion='reduce' if mode=='reduced' else 'no-preference'); page=c.new_page();errors=[]; page.on('pageerror',lambda x:errors.append(str(x)))
  if mode=='worker-failure':
   c.add_init_script('window.Worker=class {postMessage(){}terminate(){}}')
  if mode!='real':
   page.route('**/assets/world/world.min.js',lambda route: route.fulfill(status=200,content_type='application/javascript',body='setTimeout(()=>{const t=performance.now();window.__blockStart=performance.timeOrigin+t;while(performance.now()-t<1500){}window.__blockEnd=performance.timeOrigin+performance.now()},2300);setTimeout(()=>{document.documentElement.classList.add("world-ready");window.__twFinishLoad()},8000);'))
  q='?loader_stats'+('&loader_main' if mode=='fallback' else '')
  page.goto(url+q,wait_until='domcontentloaded',timeout=120000)
  if mode!='reduced':
   assert '%' not in page.locator('.tw-loading__pct').inner_text()
  if mode in ('fallback','worker-failure'): page.wait_for_function("document.querySelector('#tw-loading')?.dataset.crewRenderer==='main'",timeout=15000)
  if mode=='worker':
   page.wait_for_function("document.querySelector('#tw-loading')?.dataset.crewRenderer==='worker'",timeout=15000)
   page.wait_for_timeout(1400); page.locator('.crew-scene').screenshot(path='/tmp/wren-intro-building.png');
   page.wait_for_timeout(3500); page.locator('.crew-scene').screenshot(path='/tmp/wren-intro-patrol.png')
  if mode=='real':
   page.wait_for_function("document.documentElement.classList.contains('world-ready')",timeout=120000)
  page.wait_for_function("!document.querySelector('#tw-loading')",timeout=120000)
  d=page.evaluate('()=>({stats:window.__crewWorkerStats||[],a:window.__blockStart,b:window.__blockEnd,world:document.documentElement.classList.contains("world-ready"),opaque:window.__twLoaderOpaque,stage:document.querySelector("#stage")?.inert})')
  stats=d.pop('stats'); gaps=[g for v in stats for g in v.get('gaps',[])]; blocked=[v for v in stats if (d.get('a') or 0)<=v['at']<=(d.get('b') or 0)]
  print(mode,{**d,'worker_stats':summarize(gaps),'blocked_heartbeats':len(blocked),'phases':sorted(set(v['phase'] for v in stats)),'errors':errors},flush=True)
  assert d['world'] and not d['opaque'] and not errors,(mode,errors)
  if mode=='worker': assert len(blocked)>=2 and 'patrol' in [v['phase'] for v in stats] and 'departing' in [v['phase'] for v in stats],stats
  if mode=='real':
   assert page.locator('.tw-stops ol button').count()==5
   page.locator('.tw-stops ol button').nth(1).click(timeout=30000);page.wait_for_timeout(7000); page.screenshot(path='/tmp/wren-intro-real.png');print('real navigation after launch',page.locator('.tw-stops ol button').nth(1).get_attribute('aria-label'),flush=True)
   assert page.locator('.tw').evaluate("el=>el.classList.contains('ai-island')") or page.get_by_text("You're on AI & agents",exact=False).count(), 'AI arrival not observed'
   assert not errors,errors
  c.close()
 b.close()
srv.shutdown()
