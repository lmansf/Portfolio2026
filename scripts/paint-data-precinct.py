"""World-space civic watershed atlas, original procedural art.
Three packed charts, one opaque 1024² texture, actual route/project geometry.
Macro chart at 2x sampling; local charts fade to its exact sample at edges.
No external image asset or geometry tessellation change."""
from pathlib import Path
import json, math, sys, numpy as np
from PIL import Image
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world';variant='J' if 'J' in sys.argv[1:] else 'I' if 'I' in sys.argv[1:] else 'H' if 'H' in sys.argv[1:] else 'G' if 'G' in sys.argv[1:] else 'E';D=json.loads((ROOT/'scripts/data-morphology-plan.json').read_text())['G' if variant in ['H','I','J'] else variant]
CHARTS={'macro':{'box':[-12.2,12.2,-12.2,12.2],'rect':[0,0,512,512],'rotate':False},'city':{'box':[-5.55,1.65,-5.55,2.25],'rect':[512,0,512,512],'rotate':False},'headwater':{'box':[1.0,5.80,-6.40,.55],'rect':[0,512,1024,512],'rotate':True}}
if variant in ['H','I','J']:CHARTS['headwater']['rect']=[0,512,768,512]
G=8
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hash2(i,j,seed):return np.mod(np.sin(i*127.1+j*311.7+seed*73.2)*43758.5453,1)
def paint(X,Z):
 shape=X.shape
 def sd(poly):
  inside=np.zeros(shape,bool);dist=np.full(shape,99.)
  for a,b in zip(poly,poly[1:]+poly[:1]):
   dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1);dist=np.minimum(dist,np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz))
   if abs(dz)>1e-9:inside^=((a[1]>Z)!=(b[1]>Z))&(X<dx*(Z-a[1])/dz+a[0])
  return np.where(inside,-dist,dist)
 def seg(a,b):
  dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1);return np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz)
 def near(line):
  return np.minimum.reduce([seg(a,b) for a,b in zip(line,line[1:])])
 def C(rgb):return np.broadcast_to(np.asarray(rgb,float),shape+(3,)).copy()
 def blend(A,B,w):return A*(1-w[:,:,None])+B*w[:,:,None]
 # Coherent natural silt, damp reedbeds and dry upper meadow, no flat generic
 # dark lawn. Continuous world-space broad mottling and restrained micrograin.
 damp=np.exp(-((X+1.4)**2+(Z-5.8)**2)/22)*.56+np.exp(-((X-3.8)**2+(Z+1.8)**2)/8)*.34
 dry=np.exp(-((X-6.3)**2+(Z+4.0)**2)/18)*.79
 base=blend(C([97,128,95]),C([76,112,91]),np.minimum(1,damp));base=blend(base,C([143,145,110]),dry)
 def noise(scale,seed):
  xx=X*scale;zz=Z*scale;i=np.floor(xx);j=np.floor(zz);u=xx-i;v=zz-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
  return (hash2(i,j,seed)*(1-u)+hash2(i+1,j,seed)*u)*(1-v)+(hash2(i,j+1,seed)*(1-u)+hash2(i+1,j+1,seed)*u)*v
 broad=.14*(noise(.53,12)-.5)+.08*(noise(1.8,19)-.5)+.035*(noise(5.7,27)-.5)
 fine=(hash2(np.floor(X*47),np.floor(Z*47),23)-.5)*.035
 base*=1+(broad+fine)[:,:,None]
 # Exact planned beds: wet verdant low edges and sedge meadows, dry
 # juniper/cypress grounds integrated into settlement, not random dots.
 beds=[
  ([[-3.0,4.63],[-1.43,4.77],[-1.53,5.68],[-2.70,5.75]], [70,104,78]),
  ([[1.08,3.25],[1.55,2.62],[2.48,2.34],[2.47,3.35],[1.67,3.60]], [67,102,79]),
  ([[-8.56,2.70],[-7.06,2.65],[-7.08,3.72],[-8.25,4.04]], [76,106,82]),
  ([[-8.82,-3.82],[-6.95,-3.75],[-6.92,-2.66],[-8.73,-2.72]], [83,110,76]),
  ([[-2.12,-4.81],[-.98,-4.90],[-.77,-3.98],[-1.80,-3.87]], [94,117,80]),
  ([[2.92,6.35],[4.72,6.38],[4.75,7.22],[3.47,7.56]], [74,114,92]),
  ([[7.94,-2.55],[8.72,-2.48],[8.75,-.65],[7.98,-.53]], [107,126,88]),
 ]
 out=base.copy()
 for poly,col in beds:
  d=sd(poly);m=1-smooth(-.09,.10,d);B=C(col)*(1+(broad*.55+fine)[:,:,None]);out=blend(out,B,m)
  # subtle soil edge and mulch reveal the intentional bed outline
  edge=(1-smooth(.02,.10,d))*smooth(-.11,-.01,d);out=blend(out,C([111,116,84]),edge*.55)
 # Natural stone imagery uses staggered world-scale courses and a real
 # directional edge bevel, never large uniform pixel blocks.
 def courses(w,d,angle,rgb,seed,seam=.014,wear=1.):
  c,s=math.cos(angle),math.sin(angle);u=X*c+Z*s;v=-X*s+Z*c;j=np.floor(v/d);row=hash2(j,np.zeros_like(j),seed)
  offset=(j.astype(np.int64)%2)*w*.5+(row-.5)*w*.18;a=(u+offset)/w;i=np.floor(a);fu=(a-i)*w;fv=v-j*d
  edge=np.minimum(np.minimum(fu,w-fu),np.minimum(fv,d-fv));m=1-smooth(seam*.53,seam*1.15,edge)
  key=(1-smooth(seam,3*seam,fu))*.073+(1-smooth(seam,3*seam,fv))*.055
  val=(hash2(i,j,seed)-.5)*.14+(fine*.7+.012*np.sin(u*72+np.sin(v*9)*1.7))*wear
  return C(rgb)*(1+(val+key-m*.19)[:,:,None])
 limestone=courses(.39,.27,-.10,[178,165,138],11,.016)
 civic=courses(.52,.30,.10,[127,145,133],25,.016)
 cause=courses(.30,.24,-1.24,[167,171,150],31,.014)
 edge=courses(.34,.18,-1.24,[111,121,107],41,.014)
 dock=courses(.43,.22,.18,[157,159,130],55,.014)
 court=next(c for c in D['courts'] if c['id']=='processing-city');dist=sd(court['poly'])
 out=blend(out,edge,(1-smooth(.05,.09,dist))*(smooth(-.035,.005,dist)));out=blend(out,civic,1-smooth(-.018,.018,dist))
 # Actual authored route centerlines, not guessed visual roads. Main and
 # side paths are narrower visually than their actual collision width.
 main=np.minimum.reduce([near(r['p']) for r in D['routes'] if r['kind']=='main'])
 links=np.minimum.reduce([near(r['p']) for r in D['routes'] if r['kind']=='support'])
 docks=np.minimum.reduce([near(r['p']) for r in D['routes'] if r['kind']=='dock'])
 for dist,w,mat in [(links,.485,limestone),(docks,.46,dock),(main,.585,limestone)]:
  rim=1-smooth(w+.06,w+.11,dist);out=blend(out,edge,rim*.85);out=blend(out,mat,1-smooth(w-.018,w+.018,dist))
 # Real masonry causeway follows the headwater. A narrower curb band
 # reads where the physical parapet supports its ravine edge.
 b=near(D['overlook']['trail']);out=blend(out,edge,(1-smooth(.65,.68,b))*smooth(.59,.62,b));out=blend(out,cause,1-smooth(.58,.62,b))
 # Actual raised station foundations retain profiles; weathered stone
 # annulus and integrated contact shaded onto the atlas.
 for a in D['stations']:
  x,z,h=a['pos'];dd=np.hypot(X-x,Z-z);pad=1-smooth(a['r']+.10,a['r']+.15,dd);out=blend(out,edge,pad*.72)
  core=1-smooth(a['r']-.01,a['r']+.035,dd);out=blend(out,limestone if h>.85 else civic,core)
 for key,a in D['city'].items():
  x,z=a['to'];w,h=a['half'];dd=np.maximum(np.abs(X-x)-w,np.abs(Z-z)-h);out=blend(out,civic,(1-smooth(.03,.12,dd))*.68)
 x,z=D['park'][:2];dd=np.hypot(X-x,Z-z);out=blend(out,limestone,1-smooth(1.08,1.15,dd))
 # Stream is a true carved physical rill; its wet bank, riprap and source
 # stone catchment shade the actual bed, never paint water over dry path.
 sr=near(D['stream']);wet=(1-smooth(.41,.54,sr))*smooth(.14,.23,sr);out=blend(out,C([77,113,98]),wet);rip=(1-smooth(.24,.32,sr))*smooth(.12,.17,sr);out=blend(out,edge,rip*.64)
 sc=np.hypot(X-4.21,Z+4.35);out=blend(out,edge,(1-smooth(.36,.40,sc))*smooth(.23,.29,sc)*.92)
 if variant in ['G','H','I','J']:
  R=D['reservoir'];cx,cz=R['center'];rx,rz=R['radius'];ellipse=np.sqrt(((X-cx)/rx)**2+((Z-cz)/rz)**2)
  # Native bank material, muted riparian growth, exposed silt at the pool rim.
  bank=(1-smooth(1.06,1.22,ellipse))*smooth(.7,.84,ellipse);out=blend(out,C([93,115,91])*(1+(fine+broad*.5)[:,:,None]),bank*.85)
  rim=1-smooth(.92,1.04,ellipse);out=blend(out,C([100,106,88]),rim*.45)
  q=R['bridge'];bd=seg(q['a'],q['b']);bridge=courses(.33,.23,-.04,[166,159,139],64,.015)
  if variant in ['H','I','J']:
   # Chesapeake-derived muted riparian palette and denser reedbank silt.
   bank=(1-smooth(1.12,1.38,ellipse))*smooth(.76,.87,ellipse);out=blend(out,C([91,117,87])*(1+(broad+fine)[:,:,None]),bank*.98)
   shoal=(1-smooth(.96,1.09,ellipse))*smooth(.74,.90,ellipse);out=blend(out,C([118,107,78]),shoal*.55)
   bridge=courses(.32,.19,.035,[157,151,130],64,.012)
  out=blend(out,edge,1-smooth(q['width']*.49,q['width']*.52,bd));out=blend(out,bridge,1-smooth(q['width']*.43,q['width']*.46,bd))
 # Soft contact on the real footprints, not old generic projected shadow.
 shade=np.zeros(shape)
 for x,z,r in [*[(*a['pos'][:2],a['r']) for a in D['stations']],*[(*v['to'],math.hypot(*v['half'])) for v in D['city'].values()],(*D['park'][:2],1.06)]:
  d=np.hypot(X-x-.12,Z-z+.10);shade=np.maximum(shade,.20*np.exp(-(d/(r*.85+.21))**2))
 out*=1-shade[:,:,None]
 # Restore quiet stone arrival/docks and Park approach marker, no new
 # programmatic rings; brass inlay is within actual interactive front court.
 for q in [D['perch'],*D['docks'].values(),*D['scenicDocks'].values()]:
  dd=np.hypot(X-q[0],Z-q[1]);out=blend(out,cause,1-smooth(.50,.62,dd))
 px,pz=D['parkRing'][:2];dd=np.hypot(X-px,Z-pz);out=blend(out,C([111,134,114]),(1-smooth(.40,.43,dd))*smooth(.33,.36,dd));out=blend(out,C([174,147,100]),1-smooth(.095,.12,dd))
 return np.clip(out,0,255).astype(np.uint8)
def positions(ch,w,h):
 x0,x1,z0,z1=ch['box']
 if ch['rotate']:
  Z,X=np.meshgrid(np.linspace(z0,z1,w),np.linspace(x1,x0,h));return X,Z
 X,Z=np.meshgrid(np.linspace(x0,x1,w),np.linspace(z1,z0,h));return X,Z
atlas=np.zeros((1024,1024,3),np.uint8);macro=None
for key,ch in CHARTS.items():
 x,y,w,h=ch['rect'];rw,rh=w-2*G,h-2*G
 if key=='macro':
  X,Z=positions(ch,rw*2,rh*2);macro=np.asarray(Image.fromarray(paint(X,Z)).resize((rw,rh),Image.Resampling.LANCZOS));a=macro
 else:
  X,Z=positions(ch,rw,rh);full=paint(X,Z).astype(float);bx=(X+12.2)/24.4*(macro.shape[1]-1);by=(12.2-Z)/24.4*(macro.shape[0]-1)
  old=np.stack([ndimage.map_coordinates(macro[:,:,i],[by,bx],order=1,mode='nearest')for i in range(3)],axis=2).astype(float)
  x0,x1,z0,z1=ch['box'];edgeDist=np.minimum.reduce([X-x0,x1-X,Z-z0,z1-Z]);fade=smooth(.04,.54,edgeDist)
  a=np.clip(old*(1-fade[:,:,None])+full*fade[:,:,None],0,255).astype(np.uint8)
 atlas[y+G:y+h-G,x+G:x+w-G]=a
 atlas[y:y+G,x+G:x+w-G]=a[:1];atlas[y+h-G:y+h,x+G:x+w-G]=a[-1:]
 atlas[y:y+h,x:x+G]=atlas[y:y+h,x+G:x+G+1];atlas[y:y+h,x+w-G:x+w]=atlas[y:y+h,x+w-G-1:x+w-G]
if variant in ['H','I','J']:
 # Dedicated hand-painted sediment and quiet water charts, no new texture or
 # shader. Cliff UVs use world local planes with restrained strata variation.
 n=240;Y,X=np.mgrid[0:n,0:n]/n;g=np.random.default_rng(429);grain=(g.random((n,n))-.5)*.045
 # Uneven sediment bands, small lateral fractures, and muted moisture
 # variation. No uniform sine stripes or photo-derived texture.
 field=ndimage.gaussian_filter(g.normal(size=(n,n)),5);field/=max(np.std(field),1e-6)
 broadrock=ndimage.gaussian_filter(g.normal(size=(n,n)),15);broadrock/=max(np.std(broadrock),1e-6)
 yy=Y+.013*np.sin(X*math.tau*1.4)+.006*np.sin(X*math.tau*4.3)+field*.004
 if variant in ['I','J']:
  # Coastal-plain layered sand, silt and clay; fixed datum is top-to-bottom
  # of the whole island, not a tile reset on individual triangles.
  cuts=np.array([-.05,.085,.19,.28,.405,.52,.66,.78,.90,1.05]);tones=np.array([[125,134,105],[160,151,123],[144,138,118],[111,120,114],[151,141,114],[126,129,112],[110,117,104],[98,109,96],[88,104,97]])
  yy=Y+.010*np.sin(X*math.tau*1.4)+.004*np.sin(X*math.tau*4.3)+field*.003
  if variant=='J':
   # The physical rock ledges now carry the stratification. Keep the
   # albedo more earthen and low contrast, with granular sediment texture.
   tones=np.array([[118,128,107],[143,134,111],[135,128,110],[122,125,110],[141,129,106],[126,123,107],[117,120,104],[106,115,100],[96,107,94]])
 else:
  cuts=np.array([-.05,.07,.17,.225,.36,.43,.57,.64,.79,.91,1.05]);tones=np.array([[111,117,102],[125,121,100],[92,107,96],[138,129,107],[103,112,98],[122,117,94],[98,109,96],[131,123,103],[106,111,95],[120,119,103]])
 idx=np.clip(np.searchsorted(cuts,yy)-1,0,len(tones)-1);rock=tones[idx].astype(float);distance=np.min(abs(yy[...,None]-cuts[None,None,:]),axis=2);seam=np.exp(-(distance/.006)**2);rock*=1+(.035*field+.025*broadrock+grain-.18*seam)[...,None]
 # Discontinuous small faults break the sediment across lateral rock plates.
 for _ in range(11):
  xc=g.uniform(.05,.95);y0=g.uniform(.0,.85);length=g.uniform(.05,.20);tilt=g.uniform(-.14,.14);crack=abs(X-xc-(Y-y0)*tilt-.008*np.sin(Y*65+xc*21));mask=np.exp(-(crack/.005)**2)*smooth(y0-.01,y0+.02,Y)*(1-smooth(y0+length-.018,y0+length,Y));rock*=1-.12*mask[...,None]
 moss=np.clip((broadrock+.4)/2.1,0,1)*np.clip((field+.6)/2.0,0,1);rock=rock*(1-moss[...,None]*.25)+np.array([82,115,77])*moss[...,None]*.25
 def tile(a,x,y):
  a=np.clip(a,0,255).astype(np.uint8);atlas[y+8:y+248,x+8:x+248]=a;atlas[y:y+8,x+8:x+248]=a[:1];atlas[y+248:y+256,x+8:x+248]=a[-1:];atlas[y:y+256,x:x+8]=atlas[y:y+256,x+8:x+9];atlas[y:y+256,x+248:x+256]=atlas[y:y+256,x+247:x+248]
 tile(rock,768,512)
 # Slow water: green-blue rather than saturated cyan, broad reflections with
 # fine stretched ripples, low contrast, still readable on a phone.
 rip=np.sin(Y*math.tau*23+.9*np.sin(X*math.tau*2.3)+.28*np.sin(X*math.tau*6));broadw=.5+.5*np.sin(X*math.tau*2.1+Y*math.tau*.6);val=.036*rip*(.5+.5*np.sin(X*15+Y*8))**2+.055*broadw+.012*field+grain*.25;water=np.zeros((n,n,3));water[:]=np.array([119,155,145])*(1+val[...,None]);tile(water,768,768)
atlas[1020:,1020:]=255
target=W/('data-bluffs-atlas.webp' if variant=='J' else 'data-estuary-atlas.webp' if variant=='I' else 'data-catchment-atlas.webp' if variant=='H' else 'data-reservoir-atlas.webp' if variant=='G' else 'data-civic-precinct-atlas.webp');Image.fromarray(atlas).save(target,quality=94,method=6)
if variant=='E':(W/'data-civic-precinct-chart.js').write_text('// Original chart packing: scripts/paint-data-precinct.py\nexport const DATA_CIVIC_CHARTS='+json.dumps(CHARTS,separators=(',',':'))+';\n')
Image.fromarray(atlas).save('/tmp/wren-data-bluffs-chart.png' if variant=='J' else '/tmp/wren-data-estuary-chart.png' if variant=='I' else '/tmp/wren-data-catchment-chart.png' if variant=='H' else '/tmp/wren-data-reservoir-chart.png' if variant=='G' else '/tmp/wren-data-morphology-offline/E/civic-precinct-chart.png')
print('packed atlas', target.stat().st_size, 'bytes, 4MiB RGBA decoded, '+('5' if variant in ['H','I','J'] else '3')+' physical charts')
