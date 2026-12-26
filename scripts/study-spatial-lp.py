#!/usr/bin/env python3
"""One continuous manifold landscape study. Offline preview, not runtime terrain."""
import json, math, sys, subprocess, base64, os
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial import Delaunay
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent.parent
source="import {harborLayout} from './assets/world/coast-harbor-layout.js'; console.log(JSON.stringify(harborLayout))"
D=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=ROOT,text=True)); O=np.array(D['villageOutline']); courts=D['villageCourts']; shelves=D['villageLandShelves']; routes=D['villageRoutes']; dst=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/wren-keeper-coast-harbor-study');dst.mkdir(exist_ok=True)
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
# One deliberate prototype bank, not a repeated ring of veneer. The orchard
# faces the lower herb lane; the upper path enters its rear. The retaining
# structure is part of the shared top mesh from a surveyed cap contour to toe.
BANKS=[]
for spec in D['banks']:
 c=next(c for c in courts if c['id']==spec['id']);poly=np.array(c['poly']);bank=poly[spec['chain']];v=np.diff(bank,axis=0);l=np.linalg.norm(v,axis=1);sign=np.sign(np.cross(poly,np.roll(poly,-1,axis=0)).sum());n=np.stack([v[:,1],-v[:,0]],axis=1)/l[:,None]*sign; # chain follows clockwise/ccw orientation
 # A reversed chain (beacon) still uses the outward side determined by its polygon.
 center=poly.mean(0);test=np.sum((bank[:-1]+bank[1:])*.5-center,axis=1) # outward normals validated by midpoint dot
 for j in range(len(n)):
  if np.dot(n[j],(bank[j]+bank[j+1])*.5-center)<0:n[j]*=-1
 BANKS.append({**spec,'poly':poly,'points':bank,'v':v,'l':l,'n':n,'arc':np.r_[0,np.cumsum(l)]})
def bankproj(B,p):
 p=np.array(p);a=B['points'][:-1];v=B['v'];l=B['l'];u=np.clip(((p[:,None,:]-a)*v).sum(2)/(l*l),0,1);q=a+u[:,:,None]*v;dist=np.linalg.norm(p[:,None,:]-q,axis=2);i=np.argmin(dist,axis=1);j=np.arange(len(p));return dist[j,i],B['arc'][i]+u[j,i]*l[i]
def bankoffset(B,d):
 out=[];BANK=B['points'];BN=B['n']
 for i,p in enumerate(BANK):
  if i==0:n=BN[0]
  elif i==len(BANK)-1:n=BN[-1]
  else:
   n=BN[i-1]+BN[i];n=n/max(1e-8,np.dot(n,BN[i]))
  out.append(p+n*d)
 return np.array(out)
# Exact model-local lower foundation rects; actual model yaw faces the ring.
rects={'software-factory':[-1.12,-.74,1.12,.85],'learning-labs':[-1.085,-.876,1.085,.967],'lighthouse':[-.98,-.91,.98,.95],'quack-query':[-1.025,-.70,1.025,.77]}
PADS=[]
for st in D['villageStations']:
 x,z,h=st['pos'];ring=st['ring'];yaw=math.pi/2 if st['id']=='quack-query' else math.atan2(ring[0]-x,ring[1]-z);sc=1 if st['id']=='quack-query' else st['scale']
 a,b,c,d=rects[st['id']];m=.045;a-=m;b-=m;c+=m;d+=m
 poly=[]
 for xx,zz in [(a,b),(c,b),(c,d),(a,d)]:poly.append([x+sc*(xx*math.cos(yaw)+zz*math.sin(yaw)),z+sc*(-xx*math.sin(yaw)+zz*math.cos(yaw))])
 PADS.append({'id':st['id'],'poly':np.array(poly),'h':h+.02})
x,z,h=D['villageRobot'];PADS.append({'id':'robot-yard','poly':np.array([[x-.88,z-.79],[x+.88,z-.79],[x+.88,z+.79],[x-.88,z+.79]]),'h':h+.02})
PADS.append({'id':'signal-relay','poly':np.array([[-1.8,-2.0],[1.8,-2.0],[1.8,1.85],[-1.8,1.85]]),'h':.17})
def surface(p):
 p=np.array(p);x,z=p.T;h=np.zeros(len(p))+.02; role=np.zeros(len(p),int)
 # Geological shelf: soft strata outside structural courts. No independent face.
 for c in shelves:
  d=signed(p,np.array(c['poly']));h=np.maximum(h,.02+c['h']*smooth((.8-d)/1.60))
 for c in courts:
  d=signed(p,np.array(c['poly']));w=smooth((.68-d)/.68);
  B=next((b for b in BANKS if b['id']==c['id']),None)
  if B:
   bd,arc=bankproj(B,p);edge=smooth((.18-(bd-np.abs(d)))/.12)*smooth(arc/.42)*smooth((B['arc'][-1]-arc)/.42);t=np.clip((B['width']+.03-d)/B['width'],0,1);struct=t+(.019+.006*np.sin(arc*8.4))*np.sin(2*np.pi*6*t+.12*np.sin(arc*3))*np.sin(np.pi*t);struct=np.clip(struct,0,1);w=w*(1-edge)+struct*edge
  h=h*(1-w)+(.02+c['h'])*w;role[d<0]=1
  if c.get('garden'):
   role[signed(p,np.array(c['garden']))<0]=2
 dist,rh=near(p);kit=np.zeros(len(p));
 for B in BANKS:
  bd,arc=bankproj(B,p);kit=np.maximum(kit,smooth((.9-bd)/.55))
 w=smooth(((1.62-.20*kit)-dist)/(.52-.20*kit));h=h*(1-w)+(.02+rh)*w;role[dist<.82]=3
 for pad in PADS:
  dp=signed(p,pad['poly']);wp=smooth((.28-dp)/.28);h=h*(1-wp)+pad['h']*wp
 for B in BANKS:
  bd,arc=bankproj(B,p);od=signed(p,B['poly']);bank=(bd-np.abs(od)<.10)&(arc>.12)&(arc<B['arc'][-1]-.12)&(dist>1.18);role[bank&(od>.025)&(od<B['width']+.04)]=5;role[bank&(od>=-.10)&(od<=.025)]=6
 return h,dist,role

def sample_poly(poly,step):
 return np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/step)+1))[:-1] for a,b in zip(poly,np.roll(poly,-1,axis=0))])
outer=sample_poly(O,.43); parts=[outer,*[q['poly'] for q in PADS]]
# High detail reserved for physical movement and court edge shaping.
for r in routes:
 for a,b in zip(r['p'],r['p'][1:]):
  a,b=np.array(a[:2]),np.array(b[:2]);v=b-a;length=np.linalg.norm(v);n=np.array([-v[1],v[0]])/length
  line=np.linspace(a,b,max(2,math.ceil(length/.32)+1));parts.extend([line+n*w for w in [-1.2,-.98,-.72,-.42,0,.42,.72,.98,1.2]])
for c in courts:parts.append(sample_poly(np.array(c['poly']),.60))
for pad in PADS:
 poly=pad['poly'];parts.append(sample_poly(poly,.30));parts.append(np.array([poly.mean(0)]));mn=poly.min(0);mx=poly.max(0);grid0=np.array([(x,z) for x in np.arange(mn[0]+.12,mx[0],.32) for z in np.arange(mn[1]+.12,mx[1],.32)])
 if len(grid0):parts.append(grid0[inside(grid0,poly)])
# Shared true cap, batter and toe contour samples. No overlay triangles.
for B in BANKS:
 # Real staggered tiny course relief along a continuous batter profile. Shared
 # cap and toe stay exact; no separate stones or intersecting veneer.
 for off in [-.12,.02,*np.linspace(.045,B['width']+.03,10),B['width']+.19]:
  ring=bankoffset(B,off);parts.append(np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/.34)+1)) for a,b in zip(ring,ring[1:])]))
# Gardens and natural ground: coarser, low area and variation by silhouette.
grid=np.array([(x,z) for z in np.arange(O[:,1].min()-.2,O[:,1].max()+.3,.78) for x in np.arange(O[:,0].min()-.2,O[:,0].max()+.3,.78)]);d,_=near(grid);parts.append(grid[d>1.30]); points=np.vstack(parts);good=inside(points,O)|(abs(signed(points,O))<1e-6);points=points[good];points=np.unique(np.round(points,5),axis=0)
# Avoid near coincident constraint points (would create insignificant slivers).
cell=.045; keep=[]; bins={}
for p in points:
 k=tuple(np.round(p/cell).astype(int));
 if k not in bins:bins[k]=len(keep);keep.append(p)
points=np.array(keep);tri=Delaunay(points);F=tri.simplices;mid=points[F].mean(1);F=F[inside(mid,O)];area=np.abs(np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]));F=F[area>1e-10]
# Upward winding in x,y,z is clockwise in XZ; force top winding.
cross=np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]);F[cross>0]=F[cross>0][:,[0,2,1]]
h,d,role=surface(points)
_,profile=near(points);locked=np.zeros(len(points),bool)
for pad in PADS:
 m=signed(points,pad['poly'])<1e-7;h[m]=pad['h'];locked|=m
# Constrain actual triangle planes jointly using sparse HiGHS linear
# programming. Sixteen unit halfspaces approximating the gradient disk
# guarantee |grade|<=.235. The objective preserves authored route heights.
# Adjacent rock faces outside the actual ribbon are untouched; exact real
# foundation pad vertices are fixed. Infeasible is a REJECT, never hidden.
cf=F[d[F].min(1)<.88]
active=np.unique(cf);N=len(active);ids=np.full(len(points),-1);ids[active]=np.arange(N)
if os.environ.get('SPATIAL_DIAG'):
 E0=np.unique(np.sort(np.concatenate([cf[:,[0,1]],cf[:,[1,2]],cf[:,[2,0]]]),axis=1),axis=0);d0=np.linalg.norm(points[E0[:,0]]-points[E0[:,1]],axis=1);aa=ids[E0[:,0]];bb=ids[E0[:,1]]
 graph=coo_matrix((np.r_[d0,d0],(np.r_[aa,bb],np.r_[bb,aa])),shape=(N,N)).tocsr()
 for pad in PADS:
  v0=ids[active[signed(points[active],pad['poly'])<1e-7]]
  if not len(v0):continue
  dist=dijkstra(graph,directed=False,indices=v0,min_only=True)
  for p2 in PADS:
   if p2['h']<=pad['h']+.001:continue
   v1=ids[active[signed(points[active],p2['poly'])<1e-7]]
   if not len(v1):continue
   mn=float(np.min(dist[v1]));required=(p2['h']-pad['h'])/.235
   if mn<required+1:print('PAD-CONFLICT',pad['id'],p2['id'],'distance',round(mn,3),'required',round(required,3),'height',p2['h']-pad['h'],flush=True)
 raise SystemExit(0)

xy=points[cf];mat=np.stack([xy[:,1]-xy[:,0],xy[:,2]-xy[:,0]],axis=1);inv=np.linalg.inv(mat);G=inv @ np.array([[-1,1,0],[-1,0,1]])
angles=np.arange(16)*2*np.pi/16;dirs=np.column_stack([np.cos(angles),np.sin(angles)]);rows=[];cols=[];vals=[];rhs=[]
limit=.235*math.cos(math.pi/16)
for j,f in enumerate(cf):
 for D0 in dirs:
  k=len(rhs);rhs.append(limit);coef=D0@G[j]
  rows.extend([k]*3);cols.extend(ids[f].tolist());vals.extend(coef.tolist())
target=h[active].copy();w=np.where(d[active]<.12,45,np.where(d[active]<.74,12,2.))
for i,t in enumerate(target):
 for a in [1.,-1.]:
  k=len(rhs);rows.extend([k,k]);cols.extend([i,N+i]);vals.extend([a,-1.]);rhs.append(a*t)
M=coo_matrix((vals,(rows,cols)),shape=(len(rhs),2*N)).tocsr()
bounds=[(float(h[i]),float(h[i])) if locked[i] else (-.05,3.8) for i in active]+[(0,None)]*N
objective=np.r_[np.zeros(N),w]
print('LP start',len(cf),'triangles',N,'vertices',len(rhs),'constraints',int(locked[active].sum()),'fixed supports',flush=True)
res=linprog(objective,A_ub=M,b_ub=np.array(rhs),bounds=bounds,method='highs',options={'presolve':True,'time_limit':95})
if not res.success:raise RuntimeError('LAYOUT GRADE INFEASIBLE: '+res.message)
h[active]=res.x[:N]
print('LP solved',float(np.max(np.abs(h[active]-target))),float(np.mean(np.abs(h[active]-target))),flush=True)
# Exact material-chart regions are clipped into the physical top triangles.
# Every crossed original edge gets one shared interpolated vertex seen by both
# adjacent faces. This removes centroid-painted triangular patches without
# changing a single underlying physical plane, grade or height.
Fbase=F.copy();Vbase=np.column_stack([points[:,0],h,points[:,1]]);verts=Vbase.tolist();dist,_=near(points);masks=[]
for B in BANKS:
 bd,arc=bankproj(B,points);od=signed(points,B['poly']);masks.append(np.minimum.reduce([od-.026,B['width']+.035-od,.12-(bd-np.abs(od)),arc-.12,B['arc'][-1]-.12-arc,dist-1.12]))
mask=np.stack(masks);mask[np.abs(mask)<3e-5]=0;assert (mask>1e-7).sum(0).max()<=1,'overlapping physical bank charts';crossing={};outF=[];faceRole=[];wallBank=[]
def splitVertex(a,b,k,va,vb):
 t=float(va/(va-vb));
 length=np.linalg.norm(Vbase[b]-Vbase[a]);
 if t*length<3e-5:return a
 if (1-t)*length<3e-5:return b
 key=(min(a,b),max(a,b),k)
 if key not in crossing:crossing[key]=len(verts);verts.append((Vbase[a]*(1-t)+Vbase[b]*t).tolist())
 return crossing[key]
def clip(f,k,positive):
 out=[]
 for a,b in zip(f,np.roll(f,-1)):
  va,vb=mask[k,a],mask[k,b];aa=va>=0 if positive else va<=0;bb=vb>=0 if positive else vb<=0
  if aa:out.append(int(a))
  if aa!=bb and abs(va-vb)>1e-10:out.append(splitVertex(int(a),int(b),k,va,vb))
 ans=[]
 for a in out:
  if not ans or ans[-1]!=a:ans.append(a)
 if len(ans)>1 and ans[0]==ans[-1]:ans.pop()
 return ans
def append(poly,role,k):
 for i in range(1,len(poly)-1):
  f=[poly[0],poly[i],poly[i+1]];a,b,c=np.array([verts[j] for j in f]);area=np.linalg.norm(np.cross(b-a,c-a));
  if area<1e-11:continue
  outF.append(f);faceRole.append(role);wallBank.append(k)
roles=surface(points[Fbase].mean(1))[2]
for f,rr in zip(Fbase,roles):
 candidates=np.where((mask[:,f]>1e-8).any(1))[0];assert len(candidates)<=1,'triangle crosses independent bank charts';baseRole=0 if rr==5 else int(rr)
 if not len(candidates):append(f,baseRole,-1);continue
 k=int(candidates[0]);vals=mask[k,f]
 if np.all(vals>=0):append(f,5,k);continue
 append(clip(f,k,True),5,k);append(clip(f,k,False),baseRole,-1)
F=np.asarray(outF);faces=F.tolist();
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
n=len(loop);R=[]
for scale,y in [(.995,-.72),(.86,-2.32),(.46,-4.45)]:
 rr=[]
 for i in loop:
  p=np.array(verts[i]);rr.append(len(verts));verts.append([p[0]*(scale+.035*math.sin(p[0]*.72+p[2]*.56)),y+.24*math.sin(p[0]*.83+p[2]*.43),p[2]*(scale+.035*math.sin(p[0]*.72+p[2]*.56))])
 R.append(rr)
for upper,lower in zip([loop,*R],R):
 for j in range(n):
  k=(j+1)%n;faces.extend([[upper[k],upper[j],lower[j]],[upper[k],lower[j],lower[k]]]);faceRole.extend([4,4])
center=len(verts);verts.append([.30,-5.0,-2.10]);
for j in range(n):faces.append([R[-1][(j+1)%n],R[-1][j],center]);faceRole.append(4)
verts=np.array(verts);faces=np.array(faces); incidence=Counter(tuple(sorted(e)) for f in faces for e in zip(f,np.roll(f,-1)));assert all(x==2 for x in incidence.values())
# Projected check and route grade are measured from physical rendered triangles.
# Barycentric height query via Delaunay simplex (outside clipped faces -> nan).
valid={tuple(sorted(f)) for f in Fbase};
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
wallUV=[];
for j,(f,rr) in enumerate(zip(faces,faceRole)):
 if rr==5:
  v=verts[f];B=BANKS[wallBank[j]];_,arc=bankproj(B,v[:,[0,2]]);wallUV.extend(np.column_stack([np.clip(arc/7.306,0,1),np.clip((v[:,1]-B['toe'])/2.1,0,1)]).reshape(-1).tolist())

report['supportPads']=[{'id':pad['id'],'target':pad['h'],'min':float(np.nanmin(query(np.vstack([pad['poly'],pad['poly'].mean(0)])))),'max':float(np.nanmax(query(np.vstack([pad['poly'],pad['poly'].mean(0)]))))}for pad in PADS]
report['structuralBank']={'sharedBoundarySplitVertices':len(crossing),'length':float(sum(b['arc'][-1] for b in BANKS)),'wallTriangles':faceRole.count(5),'capTriangles':faceRole.count(6),'geometry':'integral selective course-level batter cap+toe, no overlay'}
(dst/'terrain-geometry.json').write_text(json.dumps({'positions':verts.tolist(),'faces':faces.tolist(),'role':faceRole,'wallUV':wallUV}));(dst/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))

# Generated runtime mesh retains exact XYZ positions; no quantization.
enc=lambda a:base64.b64encode(a.tobytes()).decode()
(ROOT/('assets/world/coast-spatial-'+os.environ['SPATIAL_LAYOUT']+'-data.js')).write_text('// Editable topology: scripts/study-spatial-village.py\nexport const COAST_SPATIAL_VARIANT='+json.dumps({'positions':enc(np.asarray(verts,dtype=np.float32)),'faces':enc(np.asarray(faces,dtype=np.uint16)),'role':enc(np.asarray(faceRole,dtype=np.uint8)),'wallUV':enc(np.rint(np.asarray(wallUV)*65535).astype(np.uint16))})+';\n')
