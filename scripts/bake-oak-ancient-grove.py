#!/usr/bin/env python3
"""Original native Ancient Grove surface, deterministic, one mobile atlas."""
from PIL import Image
import numpy as np, json, subprocess, os
from scipy.ndimage import gaussian_filter
from scipy.interpolate import LinearNDInterpolator
from pathlib import Path
E=dict(os.environ,OAK_EXPANSE='grove',OAK_ANCIENT='on',OAK_STORY='rootwake')
q=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {OAK_STORY as s} from "./assets/world/oak-narrative-layout.js";console.log(JSON.stringify({...s.radical,layout:s.layout}));'],text=True,env=E))
N=1536;R=27.;X,Z=np.meshgrid(np.linspace(-R,R,N),np.linspace(R,-R,N));V=np.array(q['topV']);Y=LinearNDInterpolator(V[:,[0,2]],V[:,1],fill_value=.02)(X,Z)
rng=np.random.default_rng(92031);raw=rng.normal(0,1,(N,N));fine=gaussian_filter(raw,1.8);fine/=fine.std();broad=gaussian_filter(raw,20);broad/=broad.std();speck=rng.normal(0,1.7,(N,N));v=np.clip(.42+.20*broad+.06*np.sin(X*1.4+Z*.87),0,1)
base=np.array([93,116,76])*(1-v[:,:,None])+np.array([146,148,97])*v[:,:,None];wet=np.clip(-Y/.9+.09*np.exp(-((Z-15)/5)**2),0,.72);base=base*(1-wet[:,:,None])+np.array([64,101,85])*wet[:,:,None]
root=np.exp(-(X**2+(Z+.2)**2)/32.0)*.68;base=base*(1-root[:,:,None])+np.array([117,94,69])*root[:,:,None]
# Coherent unbroken native court apron behind every real landmark, with lush
# surrounding soil rather than blanket concrete across the island.
def mask(cx,cz,rx,rz):return np.clip((1-((X-cx)/rx)**2-((Z-cz)/rz)**2)*2.4,0,1)
garden=mask(-12.1,4.6,5.2,3.85);crow=mask(12.72,2.53,4.4,3.65);city=np.maximum.reduce([mask(8.8,-14.6,2.5,3.3),mask(8.9,-21.4,6.0,1.65),mask(19.7,-14.7,2.3,3.45)])
for m,C in [(garden,[174,159,125]),(crow,[127,139,131]),(city,[145,147,133])]:base=base*(1-m[:,:,None]*.85)+np.array(C)*m[:,:,None]*.85
# Exact authored route ribbon center, street material and local chainage.
d=np.full((N,N),1e4);kind=np.zeros((N,N),np.int8);w=np.ones((N,N));sg=np.zeros((N,N));arc=np.zeros((N,N))
for r in q['layout']['routes']:
 k=2 if 'sewer' in r['kind'] or 'last-block' in r['kind'] or 'crow-underpass-court' in r['kind'] else 3 if 'root-underpass' in r['kind'] else 4 if 'direct' in r['kind'] or 'scenic' in r['kind'] else 1
 along=0.
 for a,b in zip(r['points'],r['points'][1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];l=np.hypot(dx,dz);t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(l*l),0,1);dist=np.hypot(X-a[0]-dx*t,Z-a[1]-dz*t);take=dist<d;d[take]=dist[take];kind[take]=k;w[take]=r['width'];sg[take]=((-(X-a[0])*dz+(Z-a[1])*dx)/l)[take];arc[take]=(along+t*l)[take];along+=l
edge=np.clip((w*.50-d+fine*.035)/.12+.5,0,1);street=np.zeros_like(base);street[:]=[177,157,119];street[kind==2]=[103,116,114];street[kind==3]=[142,120,91];street[kind==4]=[151,157,132]
urban=(kind==2);shoulder=np.clip((d-w*.34)/.10,0,1)*urban;street=street*(1-shoulder[:,:,None]*.9)+np.array([174,171,151])*shoulder[:,:,None]*.9
# Subtle center marking and pavement score joints. Do not paint inaccessible
# curb geometry: every edge remains the same tested native support surface.
line=np.exp(-(sg/.045)**2)*urban*(np.mod(arc,1.6)<.55)*.62;street=street*(1-line[:,:,None])+np.array([205,190,125])*line[:,:,None]
seam=np.maximum(np.exp(-((np.mod(X,.80)-.4)/.023)**2),np.exp(-((np.mod(Z,.90)-.45)/.023)**2))*np.maximum(garden,city)*.11;base=base*(1-seam[:,:,None]);street+=fine[:,:,None]*2.5+speck[:,:,None];base=base*(1-edge[:,:,None])+street*edge[:,:,None];base+=fine[:,:,None]*2.8+speck[:,:,None]
# Natural irregular perimeter tint follows exact safe outer top boundary.
rim=np.full((N,N),1e5)
poly=q['layout']['outline']
for a,b in zip(poly,poly[1:]+poly[:1]):
 dx=b[0]-a[0];dz=b[1]-a[1];u=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);rim=np.minimum(rim,np.hypot(X-a[0]-u*dx,Z-a[1]-u*dz))
f=np.clip((.20-rim)/.12,0,.85);base=base*(1-f[:,:,None])+np.array([105,116,98])*f[:,:,None]
Image.fromarray(np.clip(base,0,255).astype('uint8'),'RGB').save('assets/world/oak-ancient-grove-surface.webp',quality=84,method=5)
