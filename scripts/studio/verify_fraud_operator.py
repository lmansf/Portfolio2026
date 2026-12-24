#!/usr/bin/env python3
"""Real pointer/touch input and rendering checks for the operator exhibit."""
import argparse,http.server,threading,functools,json,statistics,pathlib
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--root',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[2]);ap.add_argument('--out',type=pathlib.Path,default=pathlib.Path('/tmp/fraud-operator-review'));ap.add_argument('--chrome',default='/opt/google/chrome/chrome');args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(args.root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_address[1]}/fraud-operator.html?debug'
def state(p):return p.evaluate('__operator.state')
def stats(p):return p.evaluate('__operator.stats')
def ready(p,n):p.wait_for_function(f'__operator.state.phase==={n}&&!__operator.state.busy',timeout=20000)
def shot(p,n):p.screenshot(path=str(args.out/(n+'.png')))
def grip_center(p):
 r=p.locator('#op-grip').bounding_box();assert r
 return r['x']+r['width']/2,r['y']+r['height']/2
def viewport(p):
 return p.evaluate("""()=>{const q=document.querySelector('#op-scene').getBoundingClientRect(),g=document.querySelector('#op-grip').getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth,scene:[q.left,q.top,q.right,q.bottom],grip:[g.left,g.top,g.right,g.bottom],hitTarget:g.width>=44&&g.height>=44,visible:g.left>=0&&g.right<=innerWidth&&g.top>=0&&g.bottom<=innerHeight,inside:g.left>=q.left-.5&&g.right<=q.right+.5&&g.top>=q.top-.5&&g.bottom<=q.bottom+.5,view:__operator.state.view}}""")
def check_view(p):
 d=viewport(p);assert not d['overflow'] and d['hitTarget'] and d['inside'] and d['visible'],d;return d
class Input:
 def __init__(self,p,c,touch):self.p=p;self.touch=touch;self.cdp=c.new_cdp_session(p) if touch else None
 def down(self):
  x,y=grip_center(self.p)
  if self.touch:self.cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  else:self.p.mouse.move(x,y);self.p.mouse.down()
  return x,y
 def move(self,x,y):
  if self.touch:self.cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
  else:self.p.mouse.move(x,y)
 def up(self):
  if self.touch:self.cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  else:self.p.mouse.up()
 def drag(self,dx,dy,f=1):
  x,y=self.down()
  for k in range(1,11):
   self.move(x+dx*f*k/10,y+dy*f*k/10);self.p.wait_for_timeout(18)
  self.up()
 def dock(self,f=1):
  pts=self.p.evaluate('__operator.points');self.drag(pts['destination']['x']-pts['packet']['x'],pts['destination']['y']-pts['packet']['y'],f)
def cadence(p):
 d=p.evaluate("""()=>new Promise(resolve=>{let a=[],last=0;requestAnimationFrame(function f(t){if(last)a.push(t-last);last=t;if(__operator.state.busy)requestAnimationFrame(f);else resolve(a)})})""")
 if not d:return {}
 d.sort();return {'hz':round(1000/statistics.mean(d),1),'p95_ms':round(d[int((len(d)-1)*.95)],1),'samples':len(d)}
def no_idle(p,delay=500):
 n=stats(p)['draws'];p.wait_for_timeout(delay);assert stats(p)['draws']==n
def run_direct(p,I,name,idx,record=False,retry=False):
 views=[];ready(p,0);views.append(check_view(p));no_idle(p)
 if retry:I.dock(.32);ready(p,0);assert state(p)['t']==0
 I.dock();r=cadence(p);ready(p,1);views.append(check_view(p));assert not state(p)['rulesDone']
 if record:shot(p,name+'-lever')
 if retry:I.drag(0,16);ready(p,1);assert state(p)['lever']==0 and not state(p)['rulesDone']
 I.drag(0,67);ready(p,2);views.append(check_view(p));assert state(p)['rulesDone'];assert p.locator('#op-rules').inner_text()=='PASS'
 I.dock();r2=cadence(p);ready(p,3);views.append(check_view(p));assert state(p)['ledgerDone'] and not state(p)['modelDone']
 if record:shot(p,name+'-core')
 I.down();p.wait_for_timeout(330);I.up();v=state(p)['charge'];assert 0<v<1,v;no_idle(p,350)
 I.down();p.wait_for_timeout(1100);I.up();r3=cadence(p);ready(p,4);views.append(check_view(p));assert state(p)['modelDone'] and not state(p)['truthDone']
 if record:shot(p,name+'-clock')
 I.drag(58,0);assert 0<state(p)['clock']<1;no_idle(p,350)
 I.drag(80,0);r4=cadence(p);ready(p,5)
 assert state(p)['truthDone'] and state(p)['reveal']==1 and idx in state(p)['visited']
 exp=[('FLAG','FRAUD'),('PASS','GOOD'),('FLAG','GOOD')][idx]
 assert (p.locator('#op-model').inner_text(),p.locator('#op-truth').inner_text())==exp
 no_idle(p);assert stats(p)['peakCalls']<=35 and stats(p)['peakTriangles']<=12000,stats(p)
 if record:shot(p,name+'-reveal')
 return {'views':views,'frames':[r,r2,r3,r4],'stats':stats(p),'outcome':exp,'idleRedraws':0}
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']
day={v['scorer']:v for v in json.loads((args.root/'data/fraud-snapshot.json').read_text())['compare_day_one']}
assert (day['rules']['caught'],day['model']['caught'],day['model']['fraud'],day['model']['legit'],day['model']['flagged']-day['model']['caught'])==(52,110,111,1964,25)
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=flags)
 for name,w,h,touch in [('phone',390,710,True),('small',320,568,True),('desktop',1280,800,False),('phone-full',390,844,True)]:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=3 if touch else 1,has_touch=touch,is_mobile=touch)
  p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
  p.goto(url,wait_until='networkidle');p.wait_for_function("document.querySelector('.op-scene.webgl')",timeout=15000)
  I=Input(p,c,touch);shot(p,name+'-arrival')
  d=run_direct(p,I,name,0,record=True,retry=True)
  if name=='phone':
   for idx in [1,2]:
    p.locator(f'[data-order="{idx}"]').tap();p.evaluate('window.scrollTo(0,0)');ready(p,0);d[f'order-{idx}']=run_direct(p,I,name,idx)
   assert len(state(p)['visited'])==3
   # Reset while a camera animation is underway without allowing stale events.
   p.locator('[data-order="0"]').tap();p.evaluate('window.scrollTo(0,0)');ready(p,0);I.dock()
   p.locator('#op-reset').click();ready(p,0);p.wait_for_timeout(750);assert state(p)['phase']==0 and not state(p)['rulesDone']
  assert not err,err;d['errors']=err;report[name]=d;c.close();print(name,json.dumps({k:v for k,v in d.items() if k!='views'}),flush=True)
  (args.out/'final.json').write_text(json.dumps(report,indent=2))
 b.close()
 # Original project source remains unchanged and the new page still works with no WebGL.
 b=pw.chromium.launch(executable_path=args.chrome,headless=True,args=['--disable-webgl','--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':710},reduced_motion='reduce')
 p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.goto(url,wait_until='networkidle');p.wait_for_function("__operator.stats.renderer==='SVG'")
 ready(p,0);p.locator('#op-grip').focus()
 for i in range(1,6):
  p.keyboard.press('Enter');ready(p,i)
  assert p.evaluate("document.activeElement.id")==('op-next' if i==5 else 'op-grip')
 assert p.locator('#op-truth').inner_text()=='FRAUD' and not err
 report['fallback-reduced-keyboard']={'renderer':'SVG','truth':p.locator('#op-truth').inner_text(),'errors':err}
 shot(p,'fallback-keyboard')
 p.keyboard.press('Enter');p.wait_for_function('__operator.state.order===1&&__operator.state.phase===0')
 assert p.evaluate("document.activeElement.id")=='op-grip'
 report['fallback-reduced-keyboard']['nextFocus']=True
 c.close()
 c=b.new_context(viewport={'width':320,'height':568},is_mobile=True,has_touch=True,reduced_motion='reduce');p=c.new_page();p.goto(url,wait_until='networkidle')
 for k in range(1,6):
  p.locator('#op-assist').tap();ready(p,k)
 p.evaluate('window.scrollTo(0,document.querySelector(".op-controls").offsetTop-20)')
 p.locator('#op-next').tap();ready(p,0)
 assert p.evaluate("()=>{const g=document.querySelector('#op-grip').getBoundingClientRect(),h=document.querySelector('.op-instruction').getBoundingClientRect();return g.top>=0&&g.bottom<=innerHeight&&h.top>=0}")
 report['small-next-scroll']={'pass':True};b.close()
 (args.out/'final.json').write_text(json.dumps(report,indent=2));print('PASS',flush=True)
