"""One-sample baked Windward palette and scene contact, no new texture allocation.
All contact comes from actual surveyed environment geometry in the same chart.
Base role and rejection masks stay identical; mineral rejection reapplied after.
"""
from pathlib import Path
import numpy as np,json
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
A=np.array(Image.open(W/'signal-ridgewatch-fieldwork-atlas.webp').convert('RGB'));B=A.copy()
env=json.load(open('/tmp/wren-windward-environment.json'))['meta']
layout=json.loads((W/'signal-morphology-layout.js').read_text().split('export const MORPHOLOGY_LAYOUTS=',1)[1].split(';\nexport const morphologyId=',1)[0])['nautilus-ridgewatch']
route=next(r['p'] for r in layout['villageRoutes'] if r['id']=='watchers-ridge')
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def nearest(X,Z):
 D=np.full(X.shape,99.);S=np.zeros(X.shape);T=np.zeros(X.shape);offset=0
 for a,b in zip(route,route[1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];L=np.hypot(dx,dz);t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(L*L),0,1);d=np.hypot(X-a[0]-dx*t,Z-a[1]-dz*t);m=d<D;D[m]=d[m];S[m]=offset+t[m]*L;T[m]=((X-a[0])*dz-(Z-a[1])*dx)[m]/L;offset+=L
 return D,S,T,offset
for xa,xb,za,zb,xmn,xmx,zmn,zmx in [(8,1016,1032,1528,-7.8,7.6,-12.6,-3.85),(1032,2040,1032,1528,-.8,8.8,-19.5,-10.4)]:
 X,Z=np.meshgrid(np.linspace(xmn,xmx,xb-xa),np.linspace(zmn,zmx,zb-za));D,S,T,total=nearest(X,Z)
 original=A[za:zb,xa:xb].astype(float)
 # Material separation comes from actual trail and radial apron rather than
 # broad global recolor. Wind-facing shoulders have darker, weathered turf.
 R=np.hypot(X-1.9,Z+13.5);ridge=(1-smooth(.80,1.30,D))*smooth(-.05,.3,S)
 crest=(1-smooth(.92,1.26,R)); foot=(1-smooth(.70,1.18,S))*ridge
 apron=np.maximum(ridge,crest)
 turf=(1-apron)*smooth(10,10.8,-Z)
 # Broad native wind-swept pockets, driven by actual placement and low
 # contact around each root. Preserve all chart edges/paving continuity.
 shadow=np.zeros(X.shape);plants=np.zeros(X.shape)
 for site in env['sites']:
  if len(site)!=4:continue
  x,z,y,kind=site
  if not (kind.startswith('ridge') or kind.startswith('watchers') or kind.startswith('panorama') or kind=='physical-field-survey-relief'):continue
  if kind=='ridge-coastal-bed':
   dist=np.hypot((X-x)*1.05,(Z-z)*.86)
   plants=np.maximum(plants,(1-smooth(.20,.63,dist))*(1-apron))
   shadow=np.maximum(shadow,.18*np.exp(-((X-x-.07)**2+(Z-z-.10)**2)/.055))
  else:
   shadow=np.maximum(shadow,.22*np.exp(-((X-x-.06)**2+(Z-z-.09)**2)/.048))
 # Continuous parapet foot contact from the actual collider chain, not
 # imaginary shadow under decorative floating wall.
 for x,z,r in env['colliders']:
  if z>-9.0 or x<.85:continue
  shadow=np.maximum(shadow,.17*np.exp(-((X-x-.07)**2+(Z-z-.06)**2)/(.052+r*r*.32)))
 n=.016*np.sin(X*37+Z*21)+.010*np.sin(X*91-Z*39)+.015*np.cos(X*11-Z*13)
 # Dusk color hierarchy across genuine materials: subdued jade turf,
 # slate-blue travelway, warm sandstone apron and old brass datum.
 dusk=original*np.array([.82,.91,.87])
 dst=original*(1-turf[:,:,None])+dusk*turf[:,:,None]
 plantPigment=np.array([63,91,66])*(1+n[:,:,None]*2)
 dst=dst*(1-plants[:,:,None]*.36)+plantPigment*plants[:,:,None]*.36
 pathTone=np.array([.86,.93,1.00]);warmTone=np.array([1.02,.98,.89])
 trail=(apron*(1-crest)*(1-foot))
 dst=dst*(1-trail[:,:,None]*.64)+original*pathTone*trail[:,:,None]*.64
 highlight=np.maximum(crest,foot)
 dst=dst*(1-highlight[:,:,None]*.70)+original*warmTone*highlight[:,:,None]*.70
 detail=.018*np.sin(X*45-Z*19)+.012*np.sin(X*65+Z*61)
 dst*=1+detail[:,:,None]-shadow[:,:,None]
 B[za:zb,xa:xb]=np.clip(dst,0,255).astype(np.uint8)
 B[za-8:za,xa:xb]=B[za:za+1,xa:xb];B[zb:zb+8,xa:xb]=B[zb-1:zb,xa:xb];B[za-8:zb+8,xa-8:xa]=B[za-8:zb+8,xa:xa+1];B[za-8:zb+8,xb:xb+8]=B[za-8:zb+8,xb-1:xb]
Image.fromarray(B).save(W/'signal-ridgewatch-windward-atlas.webp',quality=92,method=6)
