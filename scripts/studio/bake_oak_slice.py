import pathlib,sys,threading,functools,http.server,json,base64,os
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2];out=pathlib.Path(os.environ.get('OAK_BAKE_OUT','/tmp/wren-hollow-qa/bake'));out.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
src=(root/'scripts/world_bake.mjs').read_text();a=src.index('async (id, N, K, Rset) => {');b=src.index('}, id, +N, +K, Rset);',a);fn=src[a:b+1].replace('async (id, N, K, Rset) => {','async ({id,N,K,Rset}) => {',1)
fn=fn.replace('Math.PI, 4096','Math.PI, 2048').replace('g.updateMatrixWorld(true);','g.updateMatrixWorld(true); g.traverse(o=>{if(o.isLOD){o.autoUpdate=false;o.levels.forEach((l,i)=>l.object.visible=i===0);}});',1)
N=512;K=32
passes={}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/opt/google/chrome/chrome'),headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
 for name,extra,R in [('classic','&oak=classic',None),('slice','',6.24)]:
  cache=out/(name+'.npz')
  if cache.exists() and name=='classic':
   o=np.load(cache);passes[name]=tuple(o[q] for q in ['sun','sky','pts']);continue
  pg=browser.new_page(viewport={'width':400,'height':300});pg.on('pageerror',lambda e:print('PAGE ERROR:',e,flush=True));pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/world.html?debug&stepped&nobake&nobloom{extra}',wait_until='domcontentloaded',timeout=120000);pg.wait_for_function('window.__world && document.documentElement.classList.contains("world-ready")',timeout=120000)
  print('baking',name,'at',N,'x',N,'directions',K,flush=True);r=pg.evaluate(fn,{'id':'oak','N':N,'K':K,'Rset':R});print({k:r[k] for k in ['nG','nC','nP']},flush=True)
  sun,sky,pts=[np.frombuffer(base64.b64decode(r[k]),np.float32).reshape(N,N,3) if k=='pts' else np.frombuffer(base64.b64decode(r[k]),np.float32).reshape(N,N) for k in ['sun','sky','pts']];passes[name]=(sun,sky,pts);np.savez_compressed(cache,sun=sun,sky=sky,pts=pts);pg.close()
 browser.close()
srv.shutdown()
# Fit key/fill/light coefficients on overlapping open ground of the unchanged reference.
sun,sky,pts=passes['classic'];old=np.asarray(Image.open(root/'assets/world/baked/light-oak.webp').convert('RGB')).astype(np.float64)/255;yy,xx=np.mgrid[:N,:N];disk=np.hypot(xx-N/2,yy-N/2)<.485*N;seen=sky>.02;open_=disk&seen&(sky>np.percentile(sky[disk&seen],60))&(old.mean(2)>.08);coef=[]
for c in range(3):
 X=np.stack([sun[open_],sky[open_],pts[...,c][open_]],1);y=old[...,c][open_];keep=np.ones(len(y),bool)
 for _ in range(4):
  a=np.linalg.lstsq(X[keep],y[keep],rcond=None)[0];r=y-X@a;keep=np.abs(r)<2*np.std(r[keep])
 coef.append(np.maximum(a,0))
coef=np.asarray(coef);print('reference fit',coef,flush=True)
sun,sky,pts=passes['slice'];x=(xx/N-.5)*12.48;z=(yy/N-.5)*12.48;angle=np.arctan2(z,x);edge=5.35*(1+.10*np.cos(2*(angle+.58))+.045*np.cos(3*(angle-.2))-.075*np.exp(-(np.arctan2(np.sin(angle+.9),np.cos(angle+.9))/.39)**2));disk=np.hypot(x,z)<edge*.99;seen=sky>.02;open_=disk&seen&(sky>np.percentile(sky[disk&seen],65));
new=sun[...,None]*coef[:,0]+sky[...,None]*coef[:,1]+pts*coef[:,2];new*=1.40 # selected brighter woodland floor so separate routes readable on phone
# broad, desaturated sky fill under tree canopy keeps near-ground visibility.
new+=np.array([.018,.021,.027]);
# Artist-painted warm light pools, matched to the authored lantern locations. This avoids runtime point lights.
for px,pz,s,gain in [(-3.1,2.32,.40,.16),(-2.36,-2.09,.42,.17),(1.15,-3.,.40,.19),(2.9,1.55,.43,.17),(.55,1.98,.40,.18),(-3.65,-2.12,.66,.13),(1.89,-3.71,.62,.17),(4.02,.55,.54,.14)]:
 pool=np.exp(-((x-px)**2+(z-pz)**2)/(2*s*s));new+=pool[...,None]*gain*np.asarray([1,.62,.34]);
k=np.maximum(0,np.clip(sky/(.55*np.percentile(sky[disk&seen],90)),0,1)**.8);floor=.57*np.median(new[open_],axis=0);lit=np.maximum(new*k[...,None],floor);lit=np.where(disk[...,None],lit,np.median(new[open_],axis=0));lit+=np.random.default_rng(2).normal(0,.8/255,lit.shape)
# Fit is half-brightness linear convention, same as the original bake. No dynamic point lights added.
Image.fromarray((np.clip(lit,0,1)*255+.5).astype(np.uint8)).save(root/'assets/world/baked/light-oak-slice.webp','WEBP',quality=88,method=6);print('wrote actual contact shadow bake',np.percentile(lit[disk],(25,50,75,90),axis=0),flush=True)
