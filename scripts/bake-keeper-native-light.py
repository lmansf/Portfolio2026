#!/usr/bin/env python3
"""Bake actual exported static terrain/architecture triangles; no GPU or runtime lights.
Reproducible orthographic directional depth and real ground-height/occlusion maps.
Produces a synchronous packed light map and per-vertex illumination of exterior.
"""
import json,base64,sys,math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, maximum_filter
src,out=Path(sys.argv[1]),Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
p=json.loads(src.read_text());parts={a['name']:np.array(a['position'],dtype=np.float32).reshape(-1,3,3) for a in p};terrain=parts['SignalAscentTerrain'];exterior=parts['AiSliceExterior'];static=np.concatenate([a for n,a in parts.items() if n!='SignalAscentTerrain']);alls=np.concatenate([terrain,static]);N=512;S=768
# Actual top-down terrain chart extent from outline, same as browser slice.
R=max(np.sqrt(np.sum(terrain.reshape(-1,3)[:,[0,2]]**2,axis=1)))*1.055
sun=np.array([-.55,.68,.48],dtype=np.float32);sun/=np.linalg.norm(sun);u=np.cross([0,1,0],sun);u/=np.linalg.norm(u);v=np.cross(sun,u);orth=np.stack([u,v,sun]);
# Dense top-down height and directional depth rasterization against true
# triangle surfaces. Floating point barycentric coverage with conservative
# dilation only for directional bias, not fictitious ground support.
def raster(T,axes,lo,hi,n):
 t=T@axes.T; pix=(t[:,:,:2]-lo)/(hi-lo)*(n-1);dep=t[:,:,2];out=np.full((n,n),-1e10,np.float32)
 for k,a in enumerate(pix):
  mn=np.maximum(0,np.floor(a.min(0)).astype(int));mx=np.minimum(n-1,np.ceil(a.max(0)).astype(int));
  if (mn>mx).any():continue
  aa,bb,cc=a;d=bb-aa;e=cc-aa;D=d[0]*e[1]-d[1]*e[0]
  if abs(D)<1e-10:continue
  xx,yy=np.meshgrid(np.arange(mn[0],mx[0]+1),np.arange(mn[1],mx[1]+1));px=xx-aa[0];py=yy-aa[1];w1=(px*e[1]-py*e[0])/D;w2=(d[0]*py-d[1]*px)/D;ok=(w1>=-.0001)&(w2>=-.0001)&(w1+w2<=1.0001)
  z=dep[k,0]+(dep[k,1]-dep[k,0])*w1+(dep[k,2]-dep[k,0])*w2;seg=out[mn[1]:mx[1]+1,mn[0]:mx[0]+1];np.maximum(seg,np.where(ok,z,-1e10),out=seg)
 return out
# Rows are Z from positive to negative, matching original CanvasTexture UV.
top=np.array([[1,0,0],[0,0,-1],[0,1,0]],np.float32);L=np.array([-R,-R]);H=-L
h=raster(terrain,top,L,H,N);height=raster(static,top,L,H,N);valid=h>-1e8;h=np.where(valid,h,0);presence=(height>h+.12)&valid
proj=alls@orth.T;lo=proj[:,:,:2].min((0,1))-.3;hi=proj[:,:,:2].max((0,1))+.3;depth=raster(alls,orth,lo,hi,S)
# Soft shadow from actual depth, with 5-tap PCF. Self-bias plus normal
# offset keeps coplanar seams from mistakenly blackening all surfaces.
def visibility(P,bias=.07):
 q=P@orth.T;xy=(q[...,:2]-lo)/(hi-lo)*(S-1);xx=np.clip(np.rint(xy[...,0]).astype(int),1,S-2);yy=np.clip(np.rint(xy[...,1]).astype(int),1,S-2);d=q[...,2];sm=0
 for dx,dy in [(0,0),(-1,0),(1,0),(0,-1),(0,1)]:sm=sm+(depth[yy+dy,xx+dx]<=d+bias).astype(np.float32)
 return sm*.2
x,z=np.meshgrid(np.linspace(-R,R,N),np.linspace(R,-R,N));P=np.stack([x,h+.025,z],axis=-1);vis=visibility(P)
# A real geometric contact field: smaller Gaussian around static object
# footprint, broader sparse environmental occlusion, plus illumination of
# the actual gathering/working/learning/summit sequence.
occ=np.clip(gaussian_filter(presence.astype(float),2.1)*.67+gaussian_filter(presence.astype(float),5.5)*.40,0,.75)
# Calm, cool sky and pronounced warm directional sunlight; workshop under
# eaves remains subdued, academy more open, summit highest value.
sky=np.array([.47,.51,.55]);key=np.array([.24,.20,.15]);rgb=sky[None,None,:]+vis[...,None]*key[None,None,:];rgb*=1-occ[...,None]*.55
# Local authored lamps, traced against geometry; no actual new light source.
for xx,zz,s,a in [(2.81,2.60,1.25,.13),(.6,-4.2,1.6,.19),(5.4,-6.1,1.35,.17),(-5.8,-4.15,1.7,.12),(-6.4,1.1,1.3,.10),(.35,-10.60,2.3,.18),(8.35,-14.05,2.8,.28)]:
 w=np.exp(-((x-xx)**2+(z-zz)**2)/(s*s))*a;rgb+=w[...,None]*np.array([1,.67,.38])
rgb=np.clip(rgb,0,1);rgb[~valid]=sky
# Vertex bake actual exterior triangles: geometric normal, static shadow
# rays at displaced vertices, and a tight contact term from real world Y.
T=exterior;A,B,C=T[:,0],T[:,1],T[:,2];norm=np.cross(B-A,C-A);L2=np.linalg.norm(norm,axis=1);norm/=np.maximum(L2[:,None],1e-8);normal=np.repeat(norm[:,None,:],3,axis=1);Pn=T+normal*.022;vs=visibility(Pn,bias=.08);dot=np.maximum(0,normal@sun);shade=np.array([.79,.84,.91])[None,None,:]+(dot*vs)[...,None]*np.array([.35,.26,.12]);coords=(T[:,:,[0,2]]+np.array([R,R]))/(R*2)*(N-1);ix=np.clip(np.rint(coords[...,0]).astype(int),0,N-1);iz=np.clip(N-1-np.rint(coords[...,1]).astype(int),0,N-1);contact=np.exp(-np.maximum(0,T[:,:,1]-h[iz,ix])/.17)*.12;shade*=1-contact[...,None];shade=np.clip(shade,0,1.16)
# One 256 RGB565 static map at same original footprint. A simple base64
# packed synchronous CanvasTexture; no additional network fetch or load.
im=Image.fromarray(np.uint8(np.rint(rgb*255)),'RGB').resize((256,256),Image.Resampling.LANCZOS);im.save(out/'native-bake-preview.png');i=np.asarray(im).astype(np.uint16);pack=((i[:,:,0]>>3)<<11)|((i[:,:,1]>>2)<<5)|(i[:,:,2]>>3);str64=base64.b64encode(pack.astype('<u2').tobytes()).decode();
vertex=np.uint8(np.rint(np.clip(shade.reshape(-1,3)/1.20,0,1)*255));v64=base64.b64encode(vertex.tobytes()).decode()
(out/'keeper-native-bake.js').write_text('// Offline bake from actual static triangles, original creator-owned geometry.\nexport const BAKE_SIZE=256,BAKE_RADIUS='+repr(float(R))+',BAKE_VERTEX_COUNT='+str(len(vertex))+';\nexport const BAKE_RGB565="'+str64+'";\nexport const BAKE_EXTERIOR="'+v64+'";\n')
Image.fromarray(np.uint8(vis*255)).save(out/'shadow-depth-preview.png');Image.fromarray(np.uint8(occ*255)).save(out/'contact-preview.png');print(json.dumps(dict(R=float(R),terrain=len(terrain),static=len(static),exterior=len(exterior),bakedVertices=len(vertex),visibleLight=float(vis[valid].mean()),groundPixels=int(valid.sum()),min=float(rgb[valid].min()),max=float(rgb[valid].max()),payload=(out/'keeper-native-bake.js').stat().st_size)))
