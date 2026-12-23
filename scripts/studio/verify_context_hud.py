import argparse,json,statistics,threading,functools,http.server,pathlib,re
from playwright.sync_api import sync_playwright
# Local-only, repeatable mobile HUD comparison (Chromium + Playwright).
# Run with --baseline <checkout at 2bcd7cc> --output <directory>.
# The stepped cases are geometry/interaction gates, not FPS measurements.
ap=argparse.ArgumentParser()
ap.add_argument('--baseline',required=True,type=pathlib.Path)
ap.add_argument('--output',required=True,type=pathlib.Path)
ap.add_argument('--chrome',default='/opt/google/chrome/chrome')
ap.add_argument('--perf',action='store_true',help='Also run four actual normal-render samples')
args=ap.parse_args()
out=args.output;out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
def server(root):
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start();return 'http://127.0.0.1:'+str(s.server_address[1])
base=server(str(args.baseline.resolve())); new=server(str(pathlib.Path(__file__).resolve().parents[2]))
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--disable-dev-shm-usage']
def open_page(b,url,w=390,h=710,debug=True,layout='',dpr=1):
 c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=w<760,is_mobile=w<760)
 p=c.new_page();e=[];p.on('pageerror',lambda x:e.append(str(x)))
 p.goto(url+'/world.html'+('?debug&stepped&stats'+layout if debug else ''),wait_until='domcontentloaded',timeout=90000)
 p.wait_for_function("document.documentElement.classList.contains('world-ready') && !document.querySelector('#tw-loading')",timeout=120000)
 return c,p,e
def step(p,n=100):p.evaluate(f'__world.step({n})')
def tap(p,sel):p.locator(sel).first.click(timeout=5000)
def capture(p,name):
 p.evaluate("document.querySelector('.tw-stats')?.style.setProperty('visibility','hidden')")
 p.screenshot(path=str(out/(name+'.png')))
def chrome(p):
 return p.evaluate("""()=>{const sels=['.tw-id','.tw-top nav>*','.tw-where__btn','.tw-card','.tw-stops','.tw-coach','.tw-prompt'];let a=[];for(const sel of sels)for(const el of document.querySelectorAll(sel)){const s=getComputedStyle(el),r=el.getBoundingClientRect();if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.1||!r.width||!r.height)continue;a.push([Math.max(0,r.left),Math.max(0,r.top),Math.min(innerWidth,r.right),Math.min(innerHeight,r.bottom)])}let xs=[...new Set(a.flatMap(r=>[r[0],r[2]]))].sort((a,b)=>a-b),area=0;for(let i=1;i<xs.length;i++){let ys=a.filter(r=>r[0]<xs[i]&&r[2]>xs[i-1]).map(r=>[r[1],r[3]]).sort((a,b)=>a[0]-b[0]),end=0,h=0;for(let [l,r]of ys){h+=Math.max(0,r-Math.max(l,end));end=Math.max(end,r)}area+=h*(xs[i]-xs[i-1])}return {fraction:area/(innerWidth*innerHeight),rects:a}}""")
def maplabels(p):
 return p.evaluate("""()=>{let labels=[...document.querySelectorAll('.tw-label')].filter(e=>+e.style.opacity>.5).map(e=>{let r=e.getBoundingClientRect();return {name:e.innerText,x:r.x,y:r.y,w:r.width,h:r.height}}),nav=document.querySelector('.tw-stops').getBoundingClientRect(),top=document.querySelector('.tw-top').getBoundingClientRect();let collisions=[];for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){let a=labels[i],b=labels[j];if(a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)collisions.push([a.name,b.name])}return {labels,collisions,out:labels.filter(a=>a.x<0||a.y<top.bottom||a.x+a.w>innerWidth||a.y+a.h>nav.top),fit:document.querySelector('.tw').dataset.mapfit}}""")
report={'layout':{},'perf':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=flags)
 for name,url in [('old',base),('new',new)]:
  c,p,err=open_page(b,url);step(p,40);report[name]={'chrome':chrome(p),'counts':p.locator('.tw-stats').inner_text(),'errors':err};capture(p,'final-'+name);c.close()
  print(name,report[name],flush=True)
 for w,h in [(320,568),(390,710),(390,844),(1280,800)]:
  for layout in ['','&layout=v2']:
   c,p,err=open_page(b,new,w,h,layout=layout);step(p,35);tap(p,'.tw-mapbtn');step(p,130);p.wait_for_timeout(400);a=maplabels(p);a['stats']=p.locator('.tw-stats').inner_text();a['errors']=err
   name=str(w)+'x'+str(h)+('v2' if layout else '')
   report['layout'][name]=a;capture(p,'final-map-'+name)
   print('map',name,a,flush=True)
   assert len(a['labels'])==5 and not a['collisions'] and not a['out'] and not err, a
   count=re.search(r'calls (\d+)  tris ([\d.]+)k',a['stats']); assert count
   a['budget']={'calls':int(count[1]),'triangles':int(float(count[2])*1000)}
   assert a['budget']['calls']<=300 and a['budget']['triangles']<=200000,a['budget']
   # Walk after map: return to original visual detail, and exercise location list.
   tap(p,'.tw-mapbtn');step(p,45);tap(p,'.tw-where__btn');assert p.locator('.tw-where__teaser').is_visible(); assert p.locator('.tw-where__list button[data-id]').count()==7
   if w==390 and h==710 and not layout: capture(p,'final-island-list')
   tap(p,'.tw-where__list button[data-id="fraud"]');step(p,260);p.locator('.tw-ex.on').wait_for(state='visible',timeout=8000);tap(p,'.tw-ex__close');p.locator('.tw-ex').wait_for(state='hidden',timeout=8000)
   tap(p,'.tw-menubtn');assert p.locator('.tw-menu').is_visible()
   if w==390 and h==710 and not layout: capture(p,'final-menu')
   p.keyboard.press('Escape'); assert not p.locator('.tw-menu').is_visible()
   c.close()
   (out/'final-map-report.json').write_text(json.dumps(report,indent=2))
 b.close()
 (out/'final-map-report.json').write_text(json.dumps(report,indent=2))

 if args.perf:
  # Four fresh processes, paired order, 3x mobile viewport, actual normal (not debug) render loops.
  for name,url in [('old',base),('new',new),('new',new),('old',base)]:
   b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=flags)
   c,p,err=open_page(b,url,dpr=3,debug=False)
   p.wait_for_timeout(2500)
   data=p.evaluate("""()=>new Promise(resolve=>{let a=[],start=performance.now(),last=0;requestAnimationFrame(function f(t){if(last)a.push(t-last);last=t;if(performance.now()-start<6000)requestAnimationFrame(f);else {let c=document.querySelector('.tw canvas');resolve({a,size:[c.width,c.height]})}})})""")
   xs=sorted(data['a']);m={'name':name,'samples':len(xs),'hz':round(1000/statistics.mean(xs),2),'p50':round(statistics.median(xs),2),'p95':round(xs[int((len(xs)-1)*.95)],2),'canvas':data['size'],'errors':err}
   report['perf'].append(m);print('perf',m,flush=True);(out/'final-map-report.json').write_text(json.dumps(report,indent=2));b.close()
