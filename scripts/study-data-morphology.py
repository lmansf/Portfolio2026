#!/usr/bin/env python3
"""Continuous physical terrain alternatives. Shared top edges, true skirt and floor,
sparse exact route-plane grade constraints, and verified physical pad supports."""
import json, math, os, sys, base64
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial import Delaunay
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent.parent
PLANS=json.loads((ROOT/'scripts/data-morphology-plan.json').read_text())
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
def poly_sample(poly,step):
 return np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/step)+1))[:-1] for a,b in zip(poly,np.roll(poly,-1,axis=0))])
def shape(a):return 1+.075*np.cos(2*(a+.31))+.04*np.cos(3*(a-.65))+.028*np.sin(5*a-.3)-.10*np.exp(-((np.arctan2(np.sin(a+1.62),np.cos(a+1.62))/.24)**2))
def study(D):
 alt=D['id']; dst=Path('/tmp/wren-data-morphology-offline')/alt;dst.mkdir(exist_ok=True,parents=True)
 O=poly_sample(np.array(D['outline']),.25)
 routes=D['routes']; S=np.array([(a,b) for r in routes for a,b in zip(r['p'],r['p'][1:])]); A=S[:,0,:2];B=S[:,1,:2];V=B-A;L2=np.sum(V*V,axis=1)
 def near(p):
  x=np.array(p);u=np.clip(np.sum((x[:,None,:]-A)*V,axis=2)/L2,0,1);dist=np.linalg.norm(x[:,None,:]-A-u[:,:,None]*V,axis=2);nearest=dist.min(1);w=np.exp(-np.square((dist-nearest[:,None])/.22));h=(w*(S[:,0,2]+u*(S[:,1,2]-S[:,0,2]))).sum(1)/w.sum(1);return nearest,h
 pads=[]
 def circle(id,q,r):
  x,z,h=q;n=max(12,math.ceil(r*math.tau/.26));ph=np.linspace(0,math.tau,n,endpoint=False);pads.append({'id':id,'poly':np.column_stack([x+r*np.cos(ph),z+r*np.sin(ph)]),'h':h+.02})
 def rect(id,q,w,d):
  x,z,h=q;poly=np.array([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);pads.append({'id':id,'poly':poly,'h':h+.02})
 for s in D['stations']:
  circle(s['id']+' model',s['pos'],s['r']+.06);circle(s['id']+' ring',s['ring'],.37)
 for k,b in D['city'].items():rect(k,[*b['to'],D['cityLevel']],b['half'][0]+.04,b['half'][1]+.04)
 circle('Fraud ring',D['fraud'],.42);circle('Park model',D['park'],1.06);circle('Park approach',D['parkRing'],.39)
 circle('Arrival',D['perch'],.74)
 for k,q in [*D['docks'].items(),*[(x+' scenic',y) for x,y in D['scenicDocks'].items()]]:circle(k+' dock',q,.55)
 for x in [-1.17,1.53]:circle('Gateway pier',[x,5.18,0],.31)
 def surface(p):
  p=np.array(p);x,z=p.T;h=np.zeros(len(p))+.02
  # Structural shelf soft outside court, deliberately broad anchored grounds.
  for c in D['shelves']:
   dd=signed(p,np.array(c['poly']));h=np.maximum(h,.02+c['h']*smooth((.65-dd)/1.10))
  for c in D['courts']:
   dd=signed(p,np.array(c['poly']));w=smooth((.52-dd)/.85);h=h*(1-w)+(.02+c['h'])*w
  dist,rh=near(p);w=smooth((1.37-dist)/.48);h=h*(1-w)+(.02+rh)*w
  if D.get('stream'):
   SS=np.asarray(D['stream']);A0=SS[:-1,:2];B0=SS[1:,:2];V0=B0-A0;l0=np.sum(V0*V0,axis=1)
   u0=np.clip(np.sum((p[:,None,:]-A0)*V0,axis=2)/l0,0,1);dd=np.linalg.norm(p[:,None,:]-A0-u0[:,:,None]*V0,axis=2);ii=dd.argmin(1);idx=np.arange(len(p));sd=dd[idx,ii];sh=SS[ii,2]+u0[idx,ii]*(SS[ii+1,2]-SS[ii,2])
   w0=smooth((.44-sd)/.28)*smooth((dist-.81)/.21)
   h=np.minimum(h,h*(1-w0)+sh*w0)
  for f in pads:
   dd=signed(p,f['poly']);w=smooth((.30-dd)/.30);h=h*(1-w)+f['h']*w
  return h,dist
 parts=[O,*[q['poly'] for q in pads]]
 for r in routes:
  for a,b in zip(r['p'],r['p'][1:]):
   a,b=np.array(a[:2]),np.array(b[:2]);vec=b-a;L=np.linalg.norm(vec)
   if L<1e-5: continue
   n=np.array([-vec[1],vec[0]])/L;line=np.linspace(a,b,max(2,math.ceil(L/.32)+1));parts.extend([line+n*w for w in [-1.03,-.76,-.44,0,.44,.76,1.03]])
 if D.get('stream'):
  for a,b in zip(D['stream'],D['stream'][1:]):
   a,b=np.array(a[:2]),np.array(b[:2]);v=b-a;l=np.linalg.norm(v);n=np.array([-v[1],v[0]])/l;line=np.linspace(a,b,max(2,math.ceil(l/.12)+1))
   parts.extend([line+n*w for w in [-.44,-.24,-.11,0,.11,.24,.44]])
 for c in D['courts']+D['shelves']:parts.append(poly_sample(np.array(c['poly']),.62))
 for pad in pads:
  poly=pad['poly'];parts.append(poly_sample(poly,.27));parts.append(np.array([poly.mean(0)]));mn=poly.min(0);mx=poly.max(0);grid=np.array([(x,z) for x in np.arange(mn[0]+.12,mx[0],.36) for z in np.arange(mn[1]+.12,mx[1],.36)])
  if len(grid):parts.append(grid[inside(grid,poly)])
 grid=np.array([(x,z) for z in np.arange(O[:,1].min(),O[:,1].max()+.1,.70) for x in np.arange(O[:,0].min(),O[:,0].max()+.1,.70)]);d,_=near(grid);parts.append(grid[d>1.08])
 points=np.vstack(parts);good=inside(points,O)&(signed(points,O)<-.135);points=points[good];points=np.unique(np.round(points,6),axis=0)
 # Keep authored boundary and remove nearly coincident samples.
 keep=list(O);bins={tuple(np.round(p/.042).astype(int)) for p in O}
 for p in points:
  k=tuple(np.round(p/.042).astype(int))
  if k not in bins:bins.add(k);keep.append(p)
 points=np.array(keep);tri=Delaunay(points);F=tri.simplices;mid=points[F].mean(1);F=F[inside(mid,O)];area=np.abs(np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]));F=F[area>1e-10]
 cross=np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]);F[cross>0]=F[cross>0][:,[0,2,1]]
 h,d=surface(points);locked=np.zeros(len(points),bool);conflicts=[]
 for pad in pads:
  m=signed(points,pad['poly'])<1e-7
  if (locked&m&(abs(h-pad['h'])>.00001)).any():conflicts.append(pad['id'])
  h[m]=pad['h'];locked|=m
 if conflicts: raise RuntimeError('pad overlap diff heights: '+str(conflicts))
 cf=F[d[F].min(1)<.86];active=np.unique(cf);N=len(active);ids=np.full(len(points),-1);ids[active]=np.arange(N)
 # First mathematical necessary condition. If pads are too close on walkable
 # graph, no paint or relaxed slope can conflate their levels.
 E=np.unique(np.sort(np.concatenate([cf[:,[0,1]],cf[:,[1,2]],cf[:,[2,0]]]),axis=1),axis=0);dd=np.linalg.norm(points[E[:,0]]-points[E[:,1]],axis=1);aa=ids[E[:,0]];bb=ids[E[:,1]]
 graph=coo_matrix((np.r_[dd,dd],(np.r_[aa,bb],np.r_[bb,aa])),shape=(N,N)).tocsr()
 close=[]
 for pad in pads:
  v0=ids[active[signed(points[active],pad['poly'])<1e-7]]
  if not len(v0):continue
  dist=dijkstra(graph,directed=False,indices=v0,min_only=True)
  for pad2 in pads:
   if pad2['h']<=pad['h']+1e-6:continue
   v1=ids[active[signed(points[active],pad2['poly'])<1e-7]]
   if not len(v1):continue
   mn=float(np.min(dist[v1]));required=(pad2['h']-pad['h'])/.235
   if mn<required:close.append([pad['id'],pad2['id'],round(mn,3),round(required,3)])
 print(alt,'necessary conflicts',close,flush=True)
 if close: raise RuntimeError('fixed pad grade impossible, see conflicts')
 xy=points[cf];mat=np.stack([xy[:,1]-xy[:,0],xy[:,2]-xy[:,0]],axis=1);inv=np.linalg.inv(mat);G=inv@np.array([[-1,1,0],[-1,0,1]])
 angles=np.arange(16)*2*np.pi/16;dirs=np.column_stack([np.cos(angles),np.sin(angles)]);rows=[];cols=[];vals=[];rhs=[]
 limit=.235*math.cos(math.pi/16)
 for j,f in enumerate(cf):
  for D0 in dirs:
   k=len(rhs);rhs.append(limit);coef=D0@G[j];rows.extend([k]*3);cols.extend(ids[f].tolist());vals.extend(coef.tolist())
 target=h[active].copy();w=np.where(d[active]<.12,45,np.where(d[active]<.74,12,2.))
 for i,t in enumerate(target):
  for a in [1.,-1.]:
   k=len(rhs);rows.extend([k,k]);cols.extend([i,N+i]);vals.extend([a,-1.]);rhs.append(a*t)
 M=coo_matrix((vals,(rows,cols)),shape=(len(rhs),2*N)).tocsr()
 bounds=[(float(h[i]),float(h[i])) if locked[i] else (-.02,2.8) for i in active]+[(0,None)]*N
 objective=np.r_[np.zeros(N),w]
 print(alt,'LP start',len(cf),'triangles',N,'vertices',len(rhs),'constraints',int(locked[active].sum()),'fixed',flush=True)
 res=linprog(objective,A_ub=M,b_ub=np.array(rhs),bounds=bounds,method='highs',options={'presolve':True,'time_limit':70})
 if not res.success: raise RuntimeError('LAYOUT GRADE INFEASIBLE: '+res.message)
 h[active]=res.x[:N];print(alt,'LP solved',float(np.max(np.abs(h[active]-target))),flush=True)
 Vtop=np.column_stack([points[:,0],h,points[:,1]])
 count=Counter(tuple(sorted(e)) for f in F for e in zip(f,np.roll(f,-1)));boundary=[]
 for f in F:
  for a,b in zip(f,np.roll(f,-1)):
   if count[tuple(sorted((a,b)))]==1:boundary.append((a,b))
 links={int(a):int(b) for a,b in boundary};assert len(links)==len(boundary)
 start=next(iter(links));loop=[start];k=links[start]
 while k!=start and len(loop)<=len(links):loop.append(k);k=links[k]
 assert k==start and len(loop)==len(links)
 verts=Vtop.tolist();faces=F.tolist();n=len(loop);R=[]
 for scale,y in [(.99,-.70),(.78,-2.25),(.46,-4.3)]:
  rr=[]
  for i in loop:
   p=np.array(verts[i]);rr.append(len(verts));ss=scale
   # Stagger hanging rock roots in depth. Constant XZ scale preserves each
   # concavity and the no-crossing skirt; the developed profiles differ.
   yy=y
   if alt in ('D','E') and y<-.8:
    lobes=.75*math.exp(-((p[0]+6.0)**2+(p[2]+2.4)**2)/11)+.96*math.exp(-((p[0]-6.6)**2+(p[2]+4.0)**2)/10)+.64*math.exp(-((p[0]-1.5)**2+(p[2]-6.3)**2)/8)
    yy=y+(.40 if y>-3 else .64)*math.sin(.7*p[0]+.52*p[2])-(.45 if y>-3 else 1.15)*lobes
   verts.append([p[0]*ss,yy,p[2]*ss])
  R.append(rr)
 for upper,lower in zip([loop,*R],R):
  for j in range(n):
   k=(j+1)%n;faces.extend([[upper[k],upper[j],lower[j]],[upper[k],lower[j],lower[k]]])
 # Ear-clipped cap preserves each concave coastline, without duplicating
 # thousands of top vertices or creating fan overlaps.
 ring=list(R[-1]);xy=np.array([[v[0],v[2]] for v in verts]);cap=[]
 while len(ring)>3:
  rr=np.array(ring);q=xy[rr];found=False
  for j in range(len(rr)):
   a,b,c=rr[j-1],rr[j],rr[(j+1)%len(rr)];aa,bb,cc=xy[[a,b,c]]
   if np.cross(bb-aa,cc-bb)>=-1e-10:continue
   # Clockwise triangle interior is on right side of all edges.
   m=(np.cross(bb-aa,q-aa)<=1e-9)&(np.cross(cc-bb,q-bb)<=1e-9)&(np.cross(aa-cc,q-cc)<=1e-9)
   m[[j-1,j,(j+1)%len(rr)]]=False
   if m.any():continue
   cap.append([a,c,b]);ring.pop(j);found=True;break
  if not found:break
 if len(ring)==3:
  cap.append([ring[0],ring[2],ring[1]]);faces.extend(cap)
 else:
  print(alt,'ear clip fallback',len(ring))
  floor={j:i for j,i in zip(loop,R[-1])}
  for j in np.unique(F):
   if j not in floor:
    floor[j]=len(verts);verts.append([points[j,0]*.46,-4.3,points[j,1]*.46])
  faces.extend([[floor[a],floor[c],floor[b]] for a,b,c in F])
 verts=np.array(verts);faces=np.array(faces);incidence=Counter(tuple(sorted(e)) for f in faces for e in zip(f,np.roll(f,-1)));assert all(x==2 for x in incidence.values())
 triPts=verts[faces];normal=np.cross(triPts[:,1]-triPts[:,0],triPts[:,2]-triPts[:,0]);topArea=abs(normal[:len(F),1].sum()/2);outlineArea=abs(np.cross(O,np.roll(O,-1,axis=0)).sum()/2);volume=float(np.sum(triPts[:,0]*np.cross(triPts[:,1],triPts[:,2]))/6)
 assert abs(topArea-outlineArea)<.001 and (normal[:len(F),1]>0).all() and np.linalg.norm(normal,axis=1).min()>1e-10 and volume>0,(topArea,outlineArea,volume)
 # Actual top height and route longitudinal and physical face maximum grade.
 valid={tuple(sorted(f)) for f in F}
 def query(p):
  p=np.array(p);k=tri.find_simplex(p);q=np.full(len(p),np.nan)
  for i,j in enumerate(k):
   if j<0 or tuple(sorted(tri.simplices[j])) not in valid:continue
   b=tri.transform[j,:2]@(p[i]-tri.transform[j,2]);b=np.r_[b,1-b.sum()];q[i]=b@h[tri.simplices[j]]
  return q
 out=[];nprobe=0;miss=0;worst=0
 cs=[(k,v['to'],max(v['r'],math.hypot(*v['half'])*.85)) for k,v in D['city'].items()]+[(s['id'],s['pos'][:2],s['r']*.96) for s in D['stations']]+[('park',D['park'][:2],.94),('gateL',[-1.17,5.18],.25),('gateR',[1.53,5.18],.25)]
 for r in routes:
  routeWorst=0;routeMiss=0;probe=0;minClear=20;bad=[];length=0
  for a,b in zip(r['p'],r['p'][1:]):
   a,b=np.array(a[:2]),np.array(b[:2]);v=b-a;L=np.linalg.norm(v);n=np.array([-v[1],v[0]])/L;line=np.linspace(a,b,max(2,math.ceil(L/.06)+1));delta=L/(len(line)-1);length+=L
   for name,p,rad in cs:
    margin=float(np.linalg.norm(line-np.array(p),axis=1).min()-rad);minClear=min(minClear,margin)
    if margin<.38:bad.append([name,round(margin,3)])
   for off in [0,-.35,.35,-.65,.65]:
    q=query(line+n*off);routeMiss+=int(np.isnan(q).sum());routeWorst=max(routeWorst,float(np.nanmax(np.abs(np.diff(q))/delta)));probe+=len(q)
  out.append({'id':r['id'],'length':round(length,3),'centerShoulderProbes':probe,'missing':routeMiss,'maxObservedGrade':round(routeWorst,6),'minCenterClearance':round(minClear,3),'nearCollision':bad})
  nprobe+=probe;miss+=routeMiss;worst=max(worst,routeWorst)
 padStats=[]
 for f in pads:
  pp=np.vstack([f['poly'],f['poly'].mean(0)]);q=query(pp);padStats.append({'id':f['id'],'target':f['h'],'min':float(np.nanmin(q)),'max':float(np.nanmax(q)),'missing':int(np.isnan(q).sum())})
 summary={'id':alt,'name':D['name'],'topProjectedArea':float(topArea),'outlineArea':float(outlineArea),'signedVolume':volume,'zeroAreaFaces':0,'vertices':len(verts),'terrainTriangles':len(faces),'topTriangles':len(F),'edgeIncidence':dict(Counter(incidence.values())),'routeProbes':nprobe,'missingSamples':miss,'maxObservedGrade':worst,'routes':out,'pads':padStats}
 # Solids in actual terrain; report any model/foundation deviations. Blend
 # physical grade and natural height per vertex, never colors assigned to entire
 # abrupt triangles. Exact route fill is a later offline world-aligned atlas.
 (dst/'report.json').write_text(json.dumps(summary,indent=2))
 (dst/'geometry.json').write_text(json.dumps({'positions':verts.tolist(),'faces':faces.tolist(),'topCount':len(F),'outline':O.tolist()}))
 enc=lambda a:base64.b64encode(a.tobytes()).decode()
 data={'positions':enc(np.asarray(verts,dtype=np.float32)),'faces':enc(np.asarray(faces,dtype=np.uint16)),'topCount':len(F)}
 (ROOT/('assets/world/data-morphology-'+alt+'-mesh.js')).write_text('// Original offline terrain: scripts/study-data-morphology.py\nexport const DATA_MORPHOLOGY_MESH_'+alt+'='+json.dumps(data,separators=(',',':'))+';\n')
 print(alt,'PASS geometry',json.dumps({k:v for k,v in summary.items() if k not in ['routes','pads']},indent=2),flush=True)
 print('Near collision:',[(r['id'],r['nearCollision']) for r in out if r['nearCollision']])
 print('Pads:',[(p['id'],p['min'],p['max']) for p in padStats if p['max']-p['min']>.03 or p['missing']])
for a in sys.argv[1:] or ['D','L']:
 try: study(PLANS[a])
 except Exception as e:print(a,'REJECT',repr(e),flush=True)
