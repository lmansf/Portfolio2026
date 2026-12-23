import argparse,json,threading,functools,http.server,pathlib
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--baseline',required=True,type=pathlib.Path);ap.add_argument('--output',required=True,type=pathlib.Path);ap.add_argument('--chrome',default='/opt/google/chrome/chrome');args=ap.parse_args();out=args.output;out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
def server(root):
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start();return 'http://127.0.0.1:'+str(s.server_address[1])
base=server(str(args.baseline.resolve())); new=server(str(pathlib.Path(__file__).resolve().parents[2]))
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage']
def open_page(b,url,w=390,h=710,debug=True,reduce=False):
 c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<760,is_mobile=w<760,reduced_motion='reduce' if reduce else 'no-preference')
 p=c.new_page();e=[];p.on('pageerror',lambda x:e.append(str(x)))
 p.goto(url+'/world.html'+('?debug&stepped&stats' if debug else ''),wait_until='domcontentloaded',timeout=90000)
 p.wait_for_function("document.documentElement.classList.contains('world-ready') && !document.querySelector('#tw-loading')",timeout=120000)
 return c,p,e
def step(p,n=100):p.evaluate(f'__world.step({n})')
def tap(p,sel):p.locator(sel).first.click(timeout=5000)
def capture(p,name):p.screenshot(path=str(out/(name+'.png')))
def coverage(p):
 return p.evaluate("""()=>{const sels=['.tw-top .tw-where__btn','.tw-top nav button','.tw-card','.tw-stops','.tw-coach','.tw-prompt'];let a=[];for(const sel of sels)for(const el of document.querySelectorAll(sel)){const s=getComputedStyle(el),r=el.getBoundingClientRect();if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.1||!r.width||!r.height)continue;a.push({el:el.className,text:el.innerText,box:[r.x,r.y,r.width,r.height],area:r.width*r.height})}return {boxes:a,coverage:a.reduce((a,b)=>a+b.area,0)/(innerWidth*innerHeight)}}""")
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=flags)
 for name,url in [('baseline',base),('candidate',new)]:
  c,p,err=open_page(b,url);step(p,30);capture(p,name+'-arrival');report[name]={'coverage':coverage(p),'stats':p.locator('.tw-stats').inner_text(),'errors':err};c.close()
  print(name,'arrival',report[name],flush=True)
 for name,w,h,red in [('phone',390,710,False),('small',320,568,False),('desktop',1280,800,False),('reduced',390,710,True)]:
  c,p,err=open_page(b,new,w,h,reduce=red);step(p,30);d={'coverage':coverage(p),'menu':{},'islands':[],'errors':err}
  assert not p.locator('.tw-card').is_visible()
  assert not p.locator('.tw-stops').is_visible()
  assert not p.locator('.tw-classic').is_visible()
  capture(p,name+'-arrival')
  tap(p,'.tw-menubtn');p.locator('.tw-menu').wait_for(state='visible');capture(p,name+'-menu')
  d['menu']['links']=p.locator('.tw-menu a').all_inner_texts();d['menu']['sound']=p.locator('.tw-audiobtn').inner_text()
  tap(p,'.tw-audiobtn');assert p.locator('.tw-audiobtn').inner_text()!=d['menu']['sound']
  p.keyboard.press('Escape');assert not p.locator('.tw-menu').is_visible();assert p.locator('.tw-menubtn').evaluate('(e)=>e===document.activeElement')
  tap(p,'.tw-where__btn');capture(p,name+'-list');tap(p,'.tw-guidebtn');assert p.locator('.tw-card').is_visible();capture(p,name+'-guide');tap(p,'.tw-card__head');assert not p.locator('.tw-card').is_visible()
  for i in range(5):
   if i:
    tap(p,'.tw-mapbtn');step(p,100);p.wait_for_timeout(150)
    if i==1: capture(p,name+'-map')
    p.locator('.tw-stops ol button').nth(i).click(timeout=5000);step(p,180)
   tap(p,'.tw-where__btn'); entries=p.locator('.tw-where__list button[data-id]').count(); ids=p.locator('.tw-where__list button[data-id]').evaluate_all('(els)=>els.map(e=>e.dataset.id)')
   d['islands'].append({'i':i,'ids':ids,'count':entries})
   if name in ['phone','reduced']:
    for k,eid in enumerate(ids):
     if k:tap(p,'.tw-where__btn')
     tap(p,f'.tw-where__list button[data-id="{eid}"]');step(p,300)
     assert p.locator('.tw-ex').is_visible(), (name,eid,'not open')
     if i==0 and not k: capture(p,name+'-project')
     tap(p,'.tw-ex__close');p.locator('.tw-ex').wait_for(state='hidden',timeout=8000)
   else:tap(p,'.tw-where__btn')
   if i==1:
    tap(p,'.tw-where__btn');tap(p,'.tw-guidebtn');assert p.locator('.tw-relay__button').is_visible();tap(p,'.tw-relay__button');step(p,15);assert p.locator('.tw-relay__caption').is_visible();tap(p,'.tw-card__head')
   print(name,'island',i,entries,flush=True)
  d['stats']=p.locator('.tw-stats').inner_text();report[name]=d;assert not err,err;c.close()
  (out/'ui.json').write_text(json.dumps(report,indent=2));print(name,'PASS',flush=True)
 b.close()
(out/'ui.json').write_text(json.dumps(report,indent=2))
