#!/usr/bin/env python3
"""Original top atlas baked from exact native layout and heightfield. No external inputs."""
import json, sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
P=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/wren-combined-rootwake-solid-offline/rootwake-native.json');q=json.loads(P.read_text());N=768;R=12.5
x=np.linspace(-R,R,N);z=np.linspace(R,-R,N);X,Z=np.meshgrid(x,z);points=np.stack((X,Z),-1).reshape(-1,2);V=np.array(q['topV']);Y=LinearNDInterpolator(V[:,[0,2]],V[:,1],fill_value=.02)(points).reshape(N,N)
rng=np.random.default_rng(2036);raw=rng.normal(0,1,(N,N));noise=gaussian_filter(raw,3.0);noise/=noise.std();moss=gaussian_filter(raw,13.0);moss/=moss.std();soil=np.clip(.47+.22*moss+.08*np.sin(X*1.61+Z*2.11),0,1);grain=rng.normal(0,2.1,(N,N));base=np.array([100,129,86])[None,None,:]*(1-soil[:,:,None])+np.array([146,153,100])[None,None,:]*soil[:,:,None]
wet=np.clip(-Y/.9,0,.52)[:,:,None];base=base*(1-wet)+np.array([70,122,111])*wet
# Nearest real authored corridor and width/treatment classification, not a painted generic oval.
d=np.full((N,N),999.);kind=np.zeros((N,N),np.int8);width=np.full((N,N),1.2)
for r in q['layout']['routes']:
 k=2 if 'sewer' in r['kind'] else 3 if 'underpass' in r['kind'] else 4 if 'direct' in r['kind'] or 'scenic' in r['kind'] else 1
 for a,b in zip(r['points'],r['points'][1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);D=np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz);take=D<d;d[take]=D[take];kind[take]=k;width[take]=r['width']
# Crisp authored road shoulders, irregular natural edges, color zoning.
edge=d-width*.48+noise*.035;t=np.clip(.5-edge/.11,0,1);c=np.zeros_like(base);c[:]=[177,157,119];c[kind==2]=[166,163,147];c[kind==3]=[156,140,106];c[kind==4]=[158,158,132]
c+=noise[:,:,None]*4+grain[:,:,None]*.45
# A subtle solid masonry curb/seam on urban sections only; nature paths
# have dry leaf litter rather than a fake concrete edging.
curb=np.exp(-((d-width*.44)/.033)**2)*(kind==2);c=c*(1-curb[:,:,None]*.30)+np.array([205,200,184])*curb[:,:,None]*.30
base=base*(1-t[:,:,None])+c*t[:,:,None];base+=noise[:,:,None]*3+grain[:,:,None];
# Leaf-litter mottling at the unpaved shoulder, with small tonal texture.
leaf=(noise>1.35)&(moss<.35)&(t<.10);base[leaf]=base[leaf]*.90+np.array([16,10,3]);rim=np.full((N,N),99.)
for a,b in zip(q['layout']['outline'],q['layout']['outline'][1:]+q['layout']['outline'][:1]):
 dx=b[0]-a[0];dz=b[1]-a[1];u=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);rim=np.minimum(rim,np.hypot(X-a[0]-u*dx,Z-a[1]-u*dz))
r=np.clip((.15-rim)/.09,0,1)*.83;base=base*(1-r[:,:,None])+np.array([117,125,105])*r[:,:,None]
I=Image.fromarray(np.clip(base,0,255).astype('uint8'),'RGB');I.save('assets/world/oak-rootwake-surface.webp',quality=86,method=6)
