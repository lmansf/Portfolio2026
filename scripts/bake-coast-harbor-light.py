#!/usr/bin/env python3
"""Real orthographic shadow bake from exported actual scene triangles.
No runtime lights, no generated painted shadow silhouettes. Exact near/far
batch vertex positions get occlusion factors; terrain gets a soft shadow field.
"""
import json,sys,base64,hashlib
from pathlib import Path
import numpy as np
from scipy.spatial import Delaunay
from PIL import Image,ImageFilter
ROOT=Path(__file__).resolve().parent.parent;src=Path(sys.argv[1]);target=Path(sys.argv[2]);target.mkdir(exist_ok=True);G=json.loads(src.read_text());
L=np.array([-.58,.84,.38]); L/=np.linalg.norm(L); R=np.cross([0,1,0],L);R/=np.linalg.norm(R);U=np.cross(L,R);M=np.stack([R,U,L],axis=1)
P=[];groups={}
for item in G:
 v=np.asarray(item['positions']).reshape(-1,3);f=np.asarray(item['index']).reshape(-1,3) if item.get('index') else np.arange(len(v)).reshape(-1,3);n=item['name'].split('/')[0];groups[n]=(v,f)
 if 'FarCoastCampus' in n:continue
 P.append(v[f])
tri=np.concatenate(P);q=tri@M;lo=q[:,:,:2].min((0,1))-.35;hi=q[:,:,:2].max((0,1))+.35;S=1200;scale=(S-1)/(hi-lo);pix=(q[:,:,:2]-lo)*scale;dep=np.full((S,S),-1000.,dtype=np.float32)
for k,t in enumerate(pix):
 lx=max(0,int(np.floor(t[:,0].min())));hx=min(S-1,int(np.ceil(t[:,0].max())));ly=max(0,int(np.floor(t[:,1].min())));hy=min(S-1,int(np.ceil(t[:,1].max())));
 if lx>hx or ly>hy:continue
 a,b,c=t;v=b-a;w=c-a;det=v[0]*w[1]-v[1]*w[0]
 if abs(det)<1e-9:continue
 X,Y=np.meshgrid(np.arange(lx,hx+1),np.arange(ly,hy+1));dx=X-a[0];dy=Y-a[1];u=(dx*w[1]-dy*w[0])/det;v0=(v[0]*dy-v[1]*dx)/det;good=(u>=-1e-5)&(v0>=-1e-5)&(u+v0<=1+1e-5);z=q[k,0,2]+u*(q[k,1,2]-q[k,0,2])+v0*(q[k,2,2]-q[k,0,2]);d=dep[ly:hy+1,lx:hx+1];np.maximum(d,np.where(good,z,-1000),out=d)
def shadow(p,bias=.045):
 q=p@M;xy=(q[:,:2]-lo)*scale;X=np.round(xy[:,0]).astype(int);Y=np.round(xy[:,1]).astype(int);a=np.zeros(len(p));weight=0
 for dx,dy,w in [(0,0,4),(-1,0,2),(1,0,2),(0,-1,2),(0,1,2),(-2,0,1),(2,0,1),(0,-2,1),(0,2,1),(-1,-1,1),(1,-1,1),(-1,1,1),(1,1,1)]:
  dd=dep[np.clip(Y+dy,0,S-1),np.clip(X+dx,0,S-1)];a+=w*(dd>q[:,2]+bias);weight+=w
 return a/weight
# Terrain top is exact editable manifold geometry; duplicate runtime vertices
# have identical XYZ. Exclude known underside; triangulate the original XZ
# coordinates to sample the actual top height. No new support or mesh.
D=json.load(open('/tmp/wren-keeper-coast-harbor-study/terrain-geometry.json'));V=np.array(D['positions']);F=np.array(D['faces']);role=np.array(D['role']);ids=np.unique(F[role!=4]);v=V[ids];dt=Delaunay(v[:,[0,2]]);sz=752;x,z=np.meshgrid(np.linspace(-11.4,14.9,sz),np.linspace(-18.1,9.1,sz));xz=np.column_stack([x.ravel(),z.ravel()]);k=dt.find_simplex(xz);valid=k>=0;ks=np.maximum(k,0);ba=np.einsum('nij,nj->ni',dt.transform[ks,:2],xz-dt.transform[ks,2]);ba=np.column_stack([ba,1-ba.sum(1)]);Y=np.sum(ba*v[dt.simplices[ks],1],1);Y[~valid]=0.;ground=np.column_stack([xz[:,0],Y,xz[:,1]]);vv=v[dt.simplices[ks]];nn=np.cross(vv[:,1]-vv[:,0],vv[:,2]-vv[:,0]);slope=np.linalg.norm(nn[:,[0,2]],axis=1)/np.maximum(1e-6,np.abs(nn[:,1]));sh=shadow(ground,.07+.075*np.minimum(slope,3));sh[~valid]=0.;shadowImg=Image.fromarray(np.uint8(np.clip(sh.reshape(sz,sz)*255,0,255)),'L').filter(ImageFilter.GaussianBlur(.65));shadowImg.save(target/'actual-shadow-field.png')
# Vertex bake uses exact authored geometry ordering. Multipliers are linear
# luminance factors (white on exposed surfaces, darker under real roofs).
enc=lambda a:base64.b64encode(np.asarray(a,np.uint8).tobytes()).decode();data={};counts={}
for key in ['AiSliceDetailCoastCampus','AiSliceFarCoastCampus','AiSliceDetailCoastTreeCrown0','AiSliceDetailCoastTreeCrown1','AiSliceDetailCoastTreeCrown2']:
 if key not in groups:continue
 v,f=groups[key];sh=shadow(v,.055);factor=(1-.23*sh);data[key]=enc(np.round(factor*255));counts[key]={'vertices':len(v),'shadowed':int((sh>.25).sum()),'min':float(factor.min()),'mean':float(factor.mean())}
(ROOT/'assets/world/coast-harbor-bake.js').write_text('// Actual static geometry shadow bake from scripts/bake-coast-harbor-light.py\nexport const COAST_HARBOR_BAKE='+json.dumps(data)+';\n')
meta={'inputSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'actualTriangleCount':len(tri),'lightDirection':L.tolist(),'shadowMap':S,'groundShadowPixels':int((np.array(shadowImg)>64).sum()),'batches':counts};(target/'report.json').write_text(json.dumps(meta,indent=2));print(json.dumps(meta,indent=2))
