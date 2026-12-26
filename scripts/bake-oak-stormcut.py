#!/usr/bin/env python3
"""Original top atlas baked from exact native layout and heightfield. No external inputs."""
import json, sys, subprocess, numpy as np
from pathlib import Path
from PIL import Image
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
# Default input is the exact repository-native mesh, not a cached external file.
if len(sys.argv)>1 and sys.argv[1]!='--lastblock': q=json.loads(Path(sys.argv[1]).read_text())
else: q=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {oakSkyforms} from './assets/world/oak-skyform-data.js'; const a=oakSkyforms.rootwake; console.log(JSON.stringify({...a.radical,layout:a.layout}));"], text=True))
N=1024;R=12.5
x=np.linspace(-R,R,N);z=np.linspace(R,-R,N);X,Z=np.meshgrid(x,z);points=np.stack((X,Z),-1).reshape(-1,2);V=np.array(q['topV']);Y=LinearNDInterpolator(V[:,[0,2]],V[:,1],fill_value=.02)(points).reshape(N,N)
rng=np.random.default_rng(2036);raw=rng.normal(0,1,(N,N));noise=gaussian_filter(raw,3.0);noise/=noise.std();moss=gaussian_filter(raw,13.0);moss/=moss.std();soil=np.clip(.47+.22*moss+.08*np.sin(X*1.61+Z*2.11),0,1);grain=rng.normal(0,2.1,(N,N));base=np.array([100,129,86])[None,None,:]*(1-soil[:,:,None])+np.array([146,153,100])[None,None,:]*soil[:,:,None]
wet=np.clip(-Y/.9,0,.52)[:,:,None];base=base*(1-wet)+np.array([70,122,111])*wet
# Nearest real authored corridor and width/treatment classification, not a painted generic oval.
d=np.full((N,N),999.);kind=np.zeros((N,N),np.int8);width=np.full((N,N),1.2);along=np.zeros_like(d);signed=np.zeros_like(d)
for r in q['layout']['routes']:
 k=2 if 'sewer' in r['kind'] else 3 if 'underpass' in r['kind'] else 4 if 'direct' in r['kind'] or 'scenic' in r['kind'] else 1
 arc=0.
 for a,b in zip(r['points'],r['points'][1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);D=np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz);take=D<d;d[take]=D[take];kind[take]=k;width[take]=r['width'];L=np.hypot(dx,dz);along[take]=(arc+t*L)[take];signed[take]=((-(X-a[0])*dz+(Z-a[1])*dx)/L)[take];arc+=L
# Crisp authored road shoulders, irregular natural edges, color zoning.
edge=d-width*.48+noise*.035;t=np.clip(.5-edge/.11,0,1);c=np.zeros_like(base);c[:]=[177,157,119];c[kind==2]=[109,122,124];c[kind==3]=[145,133,105];c[kind==4]=[158,158,132]
# Native surface material zones: wet low culvert cool gray, ascent asphalt,
# sun-warmed concrete near the crest. Pavement remains exactly flush to turf.
urban=kind==2
high=np.clip((along-6.8)/2.6,0,1)*urban
c=c*(1-high[:,:,None]*.35)+np.array([176,169,141])*high[:,:,None]*.35
# Road edges worn by runoff, concrete shoulder flush with roadway. Sparse
# breaks in lane striping imply a storm-reclaimed city rather than racetrack.
lane=np.exp(-((signed)/.035)**2)*urban*(along>2.3)*(along<8.4)*(np.mod(along,.85)<.36)
lane*=np.clip(.80+noise*.12,0,.95)
c=c*(1-lane[:,:,None]*.72)+np.array([212,196,126])*lane[:,:,None]*.72
seam=np.exp(-((d-width*.34)/.025)**2)*urban
c=c*(1-seam[:,:,None]*.25)+np.array([189,190,178])*seam[:,:,None]*.25
shoulder=np.clip((d-width*.34)/.09,0,1)*urban
c=c*(1-shoulder[:,:,None]*.82)+np.array([172,172,151])*shoulder[:,:,None]*.82
# Narrow low-contrast algae stains follow the wettest stretch, not fake holes.
wetline=np.exp(-((signed+.29)/.12)**2)*urban*np.clip((3.5-along)/3.,0,.65)
c=c*(1-wetline[:,:,None]) + np.array([66,106,92])*wetline[:,:,None]
# Coarse aggregate and tiny irregular abrasion along concrete.
c+=noise[:,:,None]*5+grain[:,:,None]*.85
# A subtle solid masonry curb/seam on urban sections only; nature paths
# have dry leaf litter rather than a fake concrete edging.
curb=np.exp(-((d-width*.44)/.033)**2)*(kind==2);c=c*(1-curb[:,:,None]*.30)+np.array([205,200,184])*curb[:,:,None]*.30
base=base*(1-t[:,:,None])+c*t[:,:,None];base+=noise[:,:,None]*3+grain[:,:,None];
# Leaf-litter mottling at the unpaved shoulder, with small tonal texture.
leaf=(noise>1.35)&(moss<.35)&(t<.10);base[leaf]=base[leaf]*.90+np.array([16,10,3]);rim=np.full((N,N),99.)
for a,b in zip(q['layout']['outline'],q['layout']['outline'][1:]+q['layout']['outline'][:1]):
 dx=b[0]-a[0];dz=b[1]-a[1];u=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);rim=np.minimum(rim,np.hypot(X-a[0]-u*dx,Z-a[1]-u*dz))
r=np.clip((.15-rim)/.09,0,1)*.83;base=base*(1-r[:,:,None])+np.array([117,125,105])*r[:,:,None]
# Native paved district apron and plaza ending the road, preserving native
# ground continuity and rocky edge. Only the real six buildings inform it.
if '--lastblock' in sys.argv:
 street=np.zeros_like(X)
 for xx,zz in [(4.25,-5.65),(3.3,-6.4),(1.5,-7.9),(5.75,-5.5),(5.2,-7),(7.2,-6.3)]:
  street=np.maximum(street,np.exp(-((X-xx)**2/1.0+(Z-zz)**2/.82)))
 plaza=np.exp(-((X+.5)**2/2.4+(Z+7.25)**2/.37))
 paved=np.clip((np.maximum(street,plaza)-.25)/.32,0,1)*(1-t*.96)*np.clip((rim-.20)/.30,0,1)
 seams=np.maximum(np.exp(-((np.mod(X+.5,.65)-.325)/.015)**2),np.exp(-((np.mod(Z,.66)-.33)/.015)**2))
 cobble=np.array([159,156,139])+noise[:,:,None]*3+grain[:,:,None]-.14*seams[:,:,None]*np.array([159,156,139])
 base=base*(1-paved[:,:,None])+cobble*paved[:,:,None]
I=Image.fromarray(np.clip(base,0,255).astype('uint8'),'RGB');I.save('assets/world/oak-lastblock-surface.webp' if '--lastblock' in sys.argv else 'assets/world/oak-stormcut-surface.webp',quality=86,method=6)
