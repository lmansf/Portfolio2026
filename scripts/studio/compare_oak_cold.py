from pathlib import Path
import threading,http.server,functools,sys,json,statistics,time
from playwright.sync_api import sync_playwright
import os
if len(sys.argv)!=3: raise SystemExit('Usage: compare_oak_cold.py BASELINE_CHECKOUT CANDIDATE_CHECKOUT')
out=Path(os.environ.get('OAK_QA_OUT','/tmp/wren-hollow-release-qa'));out.mkdir(parents=True,exist_ok=True);R=sys.argv[1:3];result={}
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
probe='''(()=>{window.__probe={frames:[],marks:{}};let last=0;function frame(t){if(last){const l=document.querySelector('#tw-loading');__probe.frames.push([t,t-last,l&&!l.classList.contains('done')?'loader':'world']);}last=t;const p=__probe.marks;if(!p.ready&&document.documentElement.classList.contains('world-ready'))p.ready=t;if(!p.reveal&&p.ready&&!document.querySelector('#tw-loading'))p.reveal=t;requestAnimationFrame(frame)}requestAnimationFrame(frame);try{localStorage.setItem('lm-world-tips','done')}catch{}})()'''
def summarize(vals):
 if not vals:return {}
 vals=sorted(vals);return {'n':len(vals),'hz':round(1000/statistics.mean(vals),1),'p95_ms':round(vals[int((len(vals)-1)*.95)],1),'worst_ms':round(max(vals),1)}
with sync_playwright() as p:
 for name,root in zip(['baseline','slice'],R):
  srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
  b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/opt/google/chrome/chrome'),headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage']);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True);c.add_init_script(probe);pg=c.new_page();errors=[];pg.on('pageerror',lambda x:errors.append(str(x)))
  pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/world.html',wait_until='domcontentloaded',timeout=120000);pg.wait_for_function('window.__probe?.marks.reveal',timeout=120000);pg.wait_for_timeout(4500);pg.locator('.tw-stops ol button').nth(3).tap(timeout=30000);pg.evaluate('__probe.marks.select=performance.now()');pg.wait_for_timeout(16000);pg.screenshot(path=str(out/f'{name}-real-oak.png'))
  data=pg.evaluate('()=>({...__probe,end:performance.now()})');m=data['marks'];frames=data['frames'];t=m['select'];q=m['reveal'];calc=lambda a,z:summarize([r[1] for r in frames if a<r[0]<=z]);result[name]={'marks':m,'loader':calc(0,q),'first_world':calc(q,t),'after_selection':calc(t,t+5000),'later_oak':calc(t+5000,data['end']),'errors':errors};print(name,result[name],flush=True);(out/'cold-compare.json').write_text(json.dumps(result,indent=2));c.close();b.close();srv.shutdown()
