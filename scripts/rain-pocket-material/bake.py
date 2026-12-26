"""Original analytic high-to-low surface relief for Rain-pocket's one opaque static material."""
import math,json
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'assets/world';ATLAS=256
RECT={'bark':(4,4,116,116),'rock':(132,4,120,116),'leaf':(4,132,116,120),'grass':(132,132,54,120),'water':(194,132,58,120)}
def hash2(x,y,s):
 q=np.sin(x*127.1+y*311.7+s*83.19)*43758.5453123;return q-np.floor(q)
def noise(u,v,s=0):
 x=np.floor(u);y=np.floor(v);a=u-x;b=v-y;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash2(x,y,s)*(1-a)+hash2(x+1,y,s)*a)*(1-b)+(hash2(x,y+1,s)*(1-a)+hash2(x+1,y+1,s)*a)*b
base=np.full((ATLAS,ATLAS,3),255,np.uint8);normal=np.empty_like(base);normal[:]=[128,128,255];R={}
for name,(x0,y0,w,h) in RECT.items():
 W,H=w-8,h-8;U,V=np.meshgrid(np.linspace(0,1,W*4),np.linspace(0,1,H*4));warp=noise(U*7.2,V*5.9,31)-.5;small=noise(U*51,V*47,83)-.5;wide=noise(U*7.5,V*11,7)-.5
 if name=='bark':
  # Longitudinal irregular ridges in actual branch tangent direction. Deep
  # grooves wander and fragment; no periodic synthetic stripes or wood rings.
  coarse=noise(U*22+warp*2.2,V*4.9,7);fissure=np.exp(-((coarse-.46)/.080)**2);fiber=noise(U*57+warp*2.5,V*7.9,41)-.5;height=.60*coarse-.24*fissure+.09*fiber+.06*wide;color=np.stack([.94-.19*fissure+.10*wide,.91-.19*fissure+.08*wide,.87-.17*fissure+.07*wide],-1);strength=.64
 elif name=='rock':
  # Uneven sediment seam heights, chipped corners and iron-stained granular
  # faces derived from a continuous high relief, not circular boulder noise.
  # Irregular iron-stained stone grains and sparse, broken fracture marks;
  # no repeated horizontal bands across the whole berm profile.
  coarse=noise(U*8.7+warp*.9,V*10.3,27);mottled=noise(U*19,V*23,9)-.5;seam=np.exp(-((coarse-.45)/.035)**2)*np.clip((noise(U*4,V*5,8)-.38)*2.4,0,1)
  height=.15*coarse-.07*seam+.10*mottled+.035*small;color=np.stack([.95-.085*seam+.12*wide,.93-.09*seam+.09*wide,.88-.10*seam+.075*wide],-1);strength=.39
 elif name=='leaf':
  # Variegated broad compound-leaf masses. Fine irregular dimples on the
  # opaque shell silhouette; no transparent foliage cards or extra layers.
  cl=noise(U*19+warp*.6,V*23+warp*.7,3);sulcus=np.exp(-((cl-.49)/.09)**2);height=.14*cl-.035*sulcus+.04*small;color=np.stack([.91+.13*cl,.96+.08*cl,.82+.16*cl],-1);strength=.29
 elif name=='grass':
  vein=np.exp(-((U-.50)/(.060+.02*wide))**2);height=.018*vein+.015*small;color=np.stack([.86+.15*V,.91+.10*V,.81+.17*V],-1)+.025*wide[...,None];strength=.45
 else:
  ripple=.5+.5*np.sin(V*34+1.8*noise(U*5,V*6,51));glint=np.maximum(0,ripple-.76)*4*np.maximum(.1,noise(U*3,V*6,22));sky=.5+.5*noise(U*2,V*4,41);height=.008*ripple+.003*small;color=np.stack([.65+.21*sky+.14*glint,.77+.17*sky+.08*glint,.86+.12*sky+.07*glint],-1);strength=.45
 dy,dx=np.gradient(height);NX=-dx*W*4*strength/3;NY=dy*H*4*strength/3;N=np.stack([NX,NY,np.ones_like(NX)],-1);N/=np.maximum(1e-8,np.linalg.norm(N,axis=-1,keepdims=True));C=np.clip(np.round(color*255),0,255).astype(np.uint8);N=np.clip(np.round((N*.5+.5)*255),0,255).astype(np.uint8)
 # Supersampled source -> mip-friendly low map. Normalize downsampled normals.
 C=np.asarray(Image.fromarray(C).resize((W,H),Image.Resampling.LANCZOS));a=np.asarray(Image.fromarray(N).resize((W,H),Image.Resampling.LANCZOS)).astype(float)/127.5-1;a/=np.maximum(1e-8,np.linalg.norm(a,axis=-1,keepdims=True));N=np.clip(np.round((a*.5+.5)*255),0,255).astype(np.uint8);base[y0:y0+h,x0:x0+w]=np.pad(C,((4,4),(4,4),(0,0)),mode='edge');normal[y0:y0+h,x0:x0+w]=np.pad(N,((4,4),(4,4),(0,0)),mode='edge');R[name]={'sourceSamples':[W*4,H*4],'baked':[W,H],'paddingPx':4,'normalRMS':float(np.sqrt(np.mean(a[:,:,:2]**2)))}
Image.fromarray(base).save(OUT/'rain-pocket-albedo.png');Image.fromarray(normal).save(OUT/'rain-pocket-normal.png');(Path(__file__).parent/'report.json').write_text(json.dumps({'atlas':[ATLAS,ATLAS],'areas':R,'uncompressedMipPairBytes':round(2*ATLAS*ATLAS*4*4/3),'compressedBytes':(OUT/'rain-pocket-albedo.png').stat().st_size+(OUT/'rain-pocket-normal.png').stat().st_size},indent=2))
