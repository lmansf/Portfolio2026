#!/usr/bin/env python3
"""One continuous manifold landscape study. Offline preview, not runtime terrain."""
import json, math, sys, subprocess, base64
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial import Delaunay
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent.parent
source="import {villageOutline,villageCourts,villageLandShelves,villageRoutes,villageStations,villageDocks,villageScenicDocks,villageRobot,villagePerch} from './assets/world/signal-village-geometry.js'; console.log(JSON.stringify({villageOutline,villageCourts,villageLandShelves,villageRoutes,villageStations,villageDocks,villageScenicDocks,villageRobot,villagePerch}))"
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=ROOT,text=True)); O=np.array(D['villageOutline']); courts=D['villageCourts']; shelves=D['villageLandShelves']; routes=D['villageRoutes']; dst=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/wren-keeper-continuous-coast-study');dst.mkdir(exist_ok=True)
S=np.array([(a,b) for r in routes for a,b in zip(r['p'],r['p'][1:])]); A=S[:,0,:2]; B=S[:,1,:2]; V=B-A; L2=np.sum(V*V,axis=1)
def near(p):
 x=np.array(p); u=np.clip(np.sum((x[:,None,:]-A)*V,axis=2)/L2,0,1); dist=np.linalg.norm(x[:,None,:]-A-u[:,:,None]*V,axis=2); nearest=dist.min(1); w=np.exp(-np.square((dist-nearest[:,None])/.28)); h=(w*(S[:,0,2]+u*(S[:,1,2]-S[:,0,2]))).sum(1)/w.sum(1);return nearest,h

def inside(p,poly):
 p=np.array(p);x,z=p.T;out=np.zeros(len(p),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])<1e-9:continue
  out^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return out

def signed(p,poly):
 p=np.array(p);a=poly;b=np.roll(poly,-1,axis=0);v=b-a;u=np.clip(np.sum((p[:,None,:]-a)*v,2)/np.sum(v*v,1),0,1);d=np.linalg.norm(p[:,None,:]-a-u[:,:,None]*v,axis=2).min(1);return np.where(inside(p,poly),-d,d)
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)
def surface(p):
 p=np.array(p);x,z=p.T;h=np.zeros(len(p))+.02; role=np.zeros(len(p),int)
 # Geological shelf: soft strata outside structural courts. No independent face.
 for c in shelves:
  d=signed(p,np.array(c['poly']));h=np.maximum(h,.02+c['h']*smooth((.8-d)/1.60))
 for c in courts:
  d=signed(p,np.array(c['poly']));w=smooth((.68-d)/.68);h=h*(1-w)+(.02+c['h'])*w;role[d<0]=1
  if c.get('garden'):
   role[signed(p,np.array(c['garden']))<0]=2
 dist,rh=near(p);w=smooth((1.62-dist)/.52);h=h*(1-w)+(.02+rh)*w;role[dist<.82]=3
 return h,dist,role

def sample_poly(poly,step):
 return np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/step)+1))[:-1] for a,b in zip(poly,np.roll(poly,-1,axis=0))])
outer=sample_poly(O,.43); parts=[outer]
# High detail reserved for physical movement and court edge shaping.
for r in routes:
 for a,b in zip(r['p'],r['p'][1:]):
  a,b=np.array(a[:2]),np.array(b[:2]);v=b-a;length=np.linalg.norm(v);n=np.array([-v[1],v[0]])/length
  line=np.linspace(a,b,max(2,math.ceil(length/.39)+1));parts.extend([line+n*w for w in [-1.12,-.72,0,.72,1.12]])
for c in courts:parts.append(sample_poly(np.array(c['poly']),.60))
# Gardens and natural ground: coarser, low area and variation by silhouette.
grid=np.array([(x,z) for z in np.arange(-18,9,.70) for x in np.arange(-11.3,14.8,.70)]);d,_=near(grid);parts.append(grid[d>1.30]); points=np.vstack(parts);good=inside(points,O)|(abs(signed(points,O))<1e-6);points=points[good];points=np.unique(np.round(points,5),axis=0)
# Avoid near coincident constraint points (would create insignificant slivers).
cell=.045; keep=[]; bins={}
for p in points:
 k=tuple(np.round(p/cell).astype(int));
 if k not in bins:bins[k]=len(keep);keep.append(p)
points=np.array(keep);tri=Delaunay(points);F=tri.simplices;mid=points[F].mean(1);F=F[inside(mid,O)];area=np.abs(np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]));F=F[area>1e-10]
# Upward winding in x,y,z is clockwise in XZ; force top winding.
cross=np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]);F[cross>0]=F[cross>0][:,[0,2,1]]
h,d,role=surface(points)
# Enforce grade on the actual connected mesh only where playable shoulders lie.
E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0);eligible=(d[E[:,0]]<=1.10)&(d[E[:,1]]<=1.10); EE=E[eligible]; length=np.linalg.norm(points[EE[:,0]]-points[EE[:,1]],axis=1); limits=.205*length
for _ in range(24):
 for (i,j),lim in zip(EE,limits):
  dif=h[i]-h[j];err=max(0,abs(dif)-lim)*.5;h[i]-=np.sign(dif)*err;h[j]+=np.sign(dif)*err
# Constrain the plane gradient, not only edges: a narrow triangle can
# have a steeper interior gradient than any three sampled edge slopes.
cf=F[d[F].min(1)<.90]
xy=points[cf];mat=np.stack([xy[:,1]-xy[:,0],xy[:,2]-xy[:,0]],axis=1); inv=np.linalg.inv(mat)
for k in range(180):
 for f,I in zip(cf,inv):
  h0=h[f];g=I@np.array([h0[1]-h0[0],h0[2]-h0[0]]);mag=np.linalg.norm(g)
  if mag>.245:h[f]=h0.mean()+(h0-h0.mean())*.245/mag
verts=np.column_stack([points[:,0],h,points[:,1]]);faces=F.tolist();faceRole=surface(points[F].mean(1))[2].tolist()
# Every boundary edge of the real triangulated top is connected to a shared
# outer cliff ring and single bottom fan. Never emit a side of an internal top.
count=Counter(tuple(sorted(e)) for f in F for e in zip(f,np.roll(f,-1)));boundary=[]
for f in F:
 for a,b in zip(f,np.roll(f,-1)):
  if count[tuple(sorted((a,b)))]==1:boundary.append((a,b))
# one directed loop, no holes/junction defects.
links={a:b for a,b in boundary};assert len(links)==len(boundary);first=next(iter(links));loop=[first];k=links[first]
while k!=first and len(loop)<=len(links):loop.append(k);k=links[k]
assert k==first and len(loop)==len(links),(len(loop),len(links))
verts=verts.tolist();n=len(loop);R=[]
for scale,y in [(1.005,-.55),(.84,-1.95),(.57,-3.18)]:
 rr=[]
 for i in loop:
  p=np.array(verts[i]);rr.append(len(verts));verts.append([p[0]*scale,y+.13*math.sin(p[0]*.83+p[2]*.43),p[2]*scale])
 R.append(rr)
for upper,lower in zip([loop,*R],R):
 for j in range(n):
  k=(j+1)%n;faces.extend([[upper[k],upper[j],lower[j]],[upper[k],lower[j],lower[k]]]);faceRole.extend([4,4])
center=len(verts);verts.append([0,-3.5,-3]);
for j in range(n):faces.append([R[-1][(j+1)%n],R[-1][j],center]);faceRole.append(4)
verts=np.array(verts);faces=np.array(faces); incidence=Counter(tuple(sorted(e)) for f in faces for e in zip(f,np.roll(f,-1)));assert all(x==2 for x in incidence.values())
# Projected check and route grade are measured from physical rendered triangles.
# Barycentric height query via Delaunay simplex (outside clipped faces -> nan).
valid={tuple(sorted(f)) for f in F};
def query(p):
 p=np.array(p);k=tri.find_simplex(p);q=np.full(len(p),np.nan)
 for i,j in enumerate(k):
  if j<0 or tuple(sorted(tri.simplices[j])) not in valid:continue
  b=tri.transform[j,:2]@(p[i]-tri.transform[j,2]);b=np.r_[b,1-b.sum()];q[i]=b@h[tri.simplices[j]]
 return q
probes=[];worst=0;miss=0;shoulderMax=0; worst_at=None
for r in routes:
 for a,b in zip(r['p'],r['p'][1:]):
  a=np.array(a[:2]);b=np.array(b[:2]);v=b-a;L=np.linalg.norm(v);n=np.array([-v[1],v[0]])/L;line=np.linspace(a,b,max(2,math.ceil(L/.06)+1));delta=L/(len(line)-1)
  for off in [0,-.35,.35,-.68,.68]:
   q=query(line+n*off);miss+=int(np.isnan(q).sum());g=np.nanmax(np.abs(np.diff(q))/delta);
   if g>worst: worst=float(g);worst_at=[r["id"],off,line[int(np.nanargmax(np.abs(np.diff(q))))].tolist()]
   probes.extend(q.tolist());
triPts=verts[faces];normal=np.cross(triPts[:,1]-triPts[:,0],triPts[:,2]-triPts[:,0]);topArea=abs(normal[:len(F),1].sum()/2);outlineArea=abs(np.cross(O,np.roll(O,-1,axis=0)).sum()/2);volume=float(np.sum(triPts[:,0]*np.cross(triPts[:,1],triPts[:,2]))/6);assert abs(topArea-outlineArea)<.001 and (normal[:len(F),1]>0).all() and np.linalg.norm(normal,axis=1).min()>1e-10 and volume>0
report={'topProjectedArea':float(topArea),'outlineArea':float(outlineArea),'signedVolume':volume,'zeroAreaFaces':int(sum(np.linalg.norm(normal,axis=1)<1e-10)),'vertices':len(verts),'terrainTriangles':len(faces),'topTriangles':len(F),'uniqueBoundaryVertices':len(loop),'edgeIncidence':dict(Counter(incidence.values())),'routeProbes':len(probes),'missingSamples':miss,'maxObservedGrade':worst,'worstAt':worst_at,'stations':[{**s,'heightAtPosition':query([s['pos'][:2]])[0], 'heightAtRing':query([s['ring'][:2]])[0]} for s in D['villageStations']]}
(dst/'terrain-geometry.json').write_text(json.dumps({'positions':verts.tolist(),'faces':faces.tolist(),'role':faceRole}));(dst/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))

# Generated runtime mesh retains exact XYZ positions; no quantization.
enc=lambda a:base64.b64encode(a.tobytes()).decode()
(ROOT/'assets/world/coast-greybox-data.js').write_text('// Editable topology: scripts/study-keeper-continuous-coast.py\nexport const COAST_DATA='+json.dumps({'positions':enc(np.asarray(verts,dtype=np.float32)),'faces':enc(np.asarray(faces,dtype=np.uint16)),'role':enc(np.asarray(faceRole,dtype=np.uint8))})+';\n')
