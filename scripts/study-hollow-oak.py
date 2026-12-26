#!/usr/bin/env python3
"""Compare two authored Hollow Oak narratives against exact published native terrain.
Read-only source terrain, no runtime/browser, no changes to published files."""
import json, math,sys
from pathlib import Path
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from collections import Counter
D=json.load(open('/tmp/wren-hollow-oak-baseline-mesh.json'))
v=np.array(D['new']['v']).reshape(-1,3); tri0=np.array(D['new']['i']).reshape(-1,3)
# Weld duplicate polar-centre and wrap vertices by world XZ.
key=np.rint(v[:,[0,2]]*1e5).astype(int)
_,ind,inverse=np.unique(key,axis=0,return_index=True,return_inverse=True)
P=v[ind][:,[0,2]]; n=len(P); T=inverse[tri0]; T=T[(T[:,0]!=T[:,1])&(T[:,0]!=T[:,2])&(T[:,1]!=T[:,2])]
tri=P[T]; A=tri[:,1]-tri[:,0]; B=tri[:,2]-tri[:,0]
det=A[:,0]*B[:,1]-A[:,1]*B[:,0]
ok=np.abs(det)>1e-7; T=T[ok];tri=tri[ok];A=A[ok];B=B[ok];det=det[ok]
# affine per-triangle gradient coefficients (g dot x = h1-h0).
GX=np.stack([-(B[:,1]-A[:,1])/det,B[:,1]/det,-A[:,1]/det],1)
GZ=np.stack([-(-B[:,0]+A[:,0])/det,-B[:,0]/det,A[:,0]/det],1)
hbase=v[ind,1]
# Keep exact original outline strip invariant (r index >=30).
fixed={int(inverse[k]):float(v[k,1]) for k in range(len(v)) if k%35>=31}
perch=[-4.18,4.05]
dock=D['docks'];scen=D['scenic']
def R(kind,p,width=1.18):return {'kind':kind,'width':width,'points':p}
def P3(x,h):return [*x,h]
def makeA():
 p0=[*perch,0]; fork=[-.90,3.55,-.12]; cr=[3.0,1.0,-.58]; asc=[2.65,-3.00,.03]; sky=[-.85,-5.50,.88]; ret=[-2.50,-2.50,.1]; ow=[-2.55,-1.10,0.0]
 return dict(name='A: Flight Home (storm cut)',stations=[
 {'id':'crow-game','model':[4.70,-.50],'ring':cr[:2],'level':cr[2],'pad':1.45,'scale':1.5},
 {'id':'owl-park','model':[-4.45,-1.20],'ring':ow[:2],'level':ow[2],'pad':1.40,'scale':1.42}],
 routes=[
 R('marsh-threshold',[p0,[-2.75,3.95,0],fork,[.72,2.85,-.29],[2.0,2.05,-.41],cr],1.20),
 R('sewer-street-climb',[cr,[2.75,-.45,-.40],[2.65,-1.75,-.20],asc,[2.35,-4.25,.28],[1.35,-5.05,.52],[.10,-5.45,.75],sky],1.22),
 R('return-to-sanctuary',[sky,[-2.05,-5.30,.64],[-2.5,-4.0,.35],ret,ow],1.22),
 R('home-trail',[ow,[-3.05,.35,0],[-3.55,1.75,0],[-4.05,3.0,0],p0]),
 R('oak-archive',[fork,[-.4,2.45,0],[0,2.25,0],[0,1.82,0]],1.06),
 R('data-direct',[P3(dock['data'],0),[4.10,3.95,-.03],[2.9,3.70,-.06],[1.2,3.76,-.08],fork],1.14),
 R('ai-direct',[P3(dock['ai'],0),[5.45,-3.8,0],[4.1,-3.55,.01],asc]),
 R('data-scenic',[P3(scen['data'],0),[-5.68,3.55,0],p0]),
 R('ai-scenic',[P3(scen['ai'],0),[-3.80,-3.45,.03],[-3.15,-2.85,.07],ret])],
 shelves=[([0,-5.7],1.55,.90),([4.7,-.5],1.8,-.58),([-4.45,-1.2],2.1,0),([-2.0,2.8],1.4,.02)],sky=sky)
def makeB():
 p0=[*perch,0];fork=[1.17,2.64,.06];cr=[3.22,-3.25,-.72];ow=[-3.83,-1.11,-.08];sky=[6.80,1.72,.86]
 return dict(name='B: Two Realms (wetland and skyline)',stations=[
 {'id':'owl-park','model':[-4.65,-2.20],'ring':ow[:2],'level':ow[2],'pad':1.4,'scale':1.42},
 {'id':'crow-game','model':[1.80,-4.50],'ring':cr[:2],'level':cr[2],'pad':1.38,'scale':1.5}],
 routes=[
 R('marsh-threshold',[p0,[-3.62,3.73,0],[-2.64,3.83,0],[-1.50,3.63,0],[-.65,2.88,0],[0,2.45,0],fork],1.24),
 R('sewer-pass',[fork,[2.17,1.55,-.10],[2.42,0,-.24],[2.30,-1.15,-.41],[2.80,-2.18,-.54],cr]),
 R('street-to-skyline',[fork,[2.34,2.98,.18],[3.61,2.66,.36],[4.70,2.48,.53],[5.75,2.24,.69],sky]),
 R('sanctuary',[p0,[-4.80,3.13,0],[-4.80,1.65,-.02],[-4.52,.18,-.04],[-4.20,-.40,-.06],ow]),
 R('oak-archive',[[0,2.45,0],[0,1.82,0]],1.06),
 R('data-direct',[P3(dock['data'],0),[4.15,3.95,.03],[3.40,3.65,.10],[2.34,2.98,.18]],1.16),
 R('ai-direct',[P3(dock['ai'],0),[5.72,-3.60,-.08],[4.78,-3.82,-.28],[3.85,-3.66,-.50],cr]),
 R('data-scenic',[P3(scen['data'],0),[-5.68,3.55,0],p0]),
 R('ai-scenic',[P3(scen['ai'],0),[-2.55,-4.18,-.02],[-2.30,-3.24,-.03],[-2.55,-2.30,-.045],[-3.15,-1.65,-.06],ow])],
 shelves=[([6.65,.1],1.7,.86),([1.8,-4.5],1.8,-.72),([-4.65,-2.2],1.8,-.08)],sky=sky)
def near(pts,route):
 seg=np.array([(a,b)for a,b in zip(route,route[1:])]);Q=seg[:,0,:2];V=seg[:,1,:2]-Q;L=(V*V).sum(1)
 d=pts[:,None,:]-Q;tt=np.clip((d*V).sum(2)/L,0,1);dist=np.linalg.norm(d-tt[:,:,None]*V,axis=2);j=dist.argmin(1);h=seg[:,0,2]+tt*(seg[:,1,2]-seg[:,0,2]);return dist[np.arange(len(pts)),j],h[np.arange(len(pts)),j]
def smooth(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def solve(variant,limit=.245):
 centers=tri.mean(1);tr=variant['routes'];rds=[];rhs=[];tds=[]
 for r in tr:
  d,h=near(P,r['points']);rds.append(d);rhs.append(h+.02)
  d0,_=near(centers,r['points']);tds.append(d0)
 dist=np.array(rds);hh=np.array(rhs)
 # True single heightfield; broad natural banks, no stacked floors.
 desider=np.zeros(n)+.02
 for xy,rad,h in variant['shelves']:
  w=(1-smooth((np.linalg.norm(P-xy,axis=1)-rad*.72)/(rad*.86)))
  desider=desider*(1-w)+(h+.02)*w
 # At any path junction, all candidate gradients are solved together. Initial desire
 # follows nearest centreline and wider native landscape blends out smoothly.
 idx=dist.argmin(0);mn=dist.min(0);rh=hh[idx,np.arange(n)];blend=1-smooth((mn-.50)/.90);desider=desider*(1-blend)+rh*blend
 # Preserve native hollow floor and each flight ring pad. Exact rigid foundations.
 fx=dict(fixed)
 def freeze(xy,r,h):
  d=np.linalg.norm(P-xy,axis=1)
  for k in np.where(d<=r)[0]:
   if k in fx and abs(fx[k]-h)>.03:continue
   fx[k]=h
 freeze([0,-.2],1.44,.02);freeze(perch,.45,.02)
 for xy in [*dock.values(),*scen.values()]:freeze(xy,.36,.02)
 for st in variant['stations']:
  freeze(st['model'],st['pad']+(.25 if variant['name'][0]=='A' else .10),st['level']+.02)
 for st in variant['stations']:freeze(st['ring'],.10,st['level']+.02)
 # For triangles touching walking ribbons, gradient is bounded in 16 directions.
 # all triangles also bounded at .65 for physical safety where possible; outer
 # rim is naturally steep and left untouched.
 extent=np.linalg.norm(tri-centers[:,None],axis=2).max(1)
 onroute=np.min(np.array(tds),axis=0)<.51+extent*.78
 ix=np.where(onroute & ~np.all(np.isin(T,list(fixed)),axis=1))[0]
 # L1 targets, more weight to route and pad neighbourhood.
 weights=1+7*np.exp(-mn*mn/.22);cost=np.r_[np.zeros(n),weights]
 bad=[]
 for k in ix:
  t=T[k]
  for a,b in zip(t,np.roll(t,-1)):
   if a in fx and b in fx:
    dist0=np.linalg.norm(P[a]-P[b])
    if dist0>0:
     slope=abs(fx[a]-fx[b])/dist0
     if slope>limit:bad.append((slope,P[a].tolist(),P[b].tolist(),fx[a],fx[b]))
 print('FIXED EDGE',sorted(bad,reverse=True)[:9])
 rr=[];cc=[];vv=[];Bnd=[];row=0
 def rows(k,coeff,lim):
  nonlocal row
  t=T[k];l=len(k);rr.extend(np.repeat(np.arange(row,row+l),3));cc.extend(t.ravel());vv.extend(coeff.ravel());Bnd.extend(np.full(l,lim));row+=l
 for a in np.arange(16)*np.pi/8:
  rows(ix,GX[ix]*math.cos(a)+GZ[ix]*math.sin(a),limit*math.cos(np.pi/16))
 # L1 linearization.
 for s in [-1,1]:
  rr.extend(np.repeat(np.arange(row,row+n),2));cc.extend(np.stack([np.arange(n),np.arange(n)+n],1).ravel());vv.extend(np.tile([s,-1],n));Bnd.extend(s*desider);row+=n
 bounds=[(fx[k],fx[k]) if k in fx else (-1.25,1.40) for k in range(n)]+[(0,None)]*n
 mat=coo_matrix((vv,(rr,cc)),shape=(row,2*n)).tocsr()
 res=linprog(cost,A_ub=mat,b_ub=Bnd,bounds=bounds,method='highs')
 info={'name':variant['name'],'verts':n,'triangles':len(T),'constrained_faces':len(ix),'fixed_verts':len(fx),'feasible':bool(res.success),'status':res.message}
 if not res.success:return info,None
 H=res.x[:n];G=np.hypot((GX*H[T]).sum(1),(GZ*H[T]).sum(1))
 # Exact triangle point lookup (radial mesh non-Delaunay; use all actual triangles)
 def surface(q):
  q=np.asarray(q);d=q-tri[:,0];x=(d[:,0]*B[:,1]-d[:,1]*B[:,0])/det;y=(A[:,0]*d[:,1]-A[:,1]*d[:,0])/det
  j=np.where((x>-1e-7)&(y>-1e-7)&(x+y<1+1e-7))[0]
  if not len(j):return None
  k=j[0];return float(H[T[k,0]]+x[k]*(H[T[k,1]]-H[T[k,0]])+y[k]*(H[T[k,2]]-H[T[k,0]]))
 prs=[]
 for r in tr:
  data=[];count=0;missing=0;maxLong=0;maxCross=0
  for a,b in zip(r['points'],r['points'][1:]):
   a,b=np.array(a),np.array(b);d=b[:2]-a[:2];L=np.linalg.norm(d);N=max(1,math.ceil(L/.045));normal=np.array([-d[1],d[0]])/L;last=None
   for q in np.linspace(a[:2],b[:2],N+1):
    y=surface(q)
    if y is None:missing+=1;continue
    if last is not None:maxLong=max(maxLong,abs(y-last)/(L/N))
    last=y
    for off in [-.55,-.28,0,.28,.55]:
     h=surface(q+normal*off);count+=1
     if h is None:missing+=1
     elif off:maxCross=max(maxCross,abs(y-h)/abs(off))
    data.append(y)
  prs.append({'kind':r['kind'],'samples':count,'missing':missing,'max_grade':round(maxLong,4),'max_cross_grade':round(maxCross,4),'min_y':round(min(data),4),'max_y':round(max(data),4),'length':round(sum(math.dist(a[:2],b[:2]) for a,b in zip(r['points'],r['points'][1:])),2)})
 stp=[]
 for st in variant['stations']:
  pts=[np.array(st['model'])+st['pad']*np.array([math.cos(a),math.sin(a)]) for a in np.arange(32)*2*np.pi/32];ys=[surface(p) for p in pts];yy=surface(st['model']);stp.append({'id':st['id'],'model':yy,'ring':surface(st['ring']),'footing_range':[min(ys),max(ys)],'deviation':max(abs(np.array(ys)-yy))})
 info.update({'triangular_route_gradient_max':float(G[ix].max()),'terrain_min_y':float(H.min()),'terrain_max_y':float(H.max()),'actual_skyline':surface(variant['sky'][:2]),'fixed_pad_results':stp,'routes':prs,'all_samples':sum(p['samples'] for p in prs),'misses':sum(p['missing'] for p in prs),'max_route_grade':max(p['max_grade'] for p in prs),'max_shoulder_grade':max(p['max_cross_grade'] for p in prs)})
 return info,H[inverse]
if __name__=='__main__':
 for key,f in [('A',makeA),('B',makeB)]:
  vi=f();report,y=solve(vi)
  print(json.dumps(report,indent=2),flush=True)
  Path('/tmp/wren-hollow-oak-'+key+'-report.json').write_text(json.dumps(report,indent=2))
  if y is not None:Path('/tmp/wren-hollow-oak-'+key+'-geometry.json').write_text(json.dumps({'layout':vi,'heights':y.tolist(),'report':report},separators=(',',':')))
