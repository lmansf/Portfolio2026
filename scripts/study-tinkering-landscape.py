#!/usr/bin/env python3
"""Authored ridge alternatives: exact Delaunay terrain, constrained physical foot grade.
Neither layout is production: selected only with explicit tinkeringTerrain query/env."""
import json, math, sys, base64, os
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial import Delaunay
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
ROOT=Path(__file__).resolve().parent.parent
ID=sys.argv[1] if len(sys.argv)>1 else 'A'
R=7.3
perch=[-4.46,3.60]; centers=dict(tv=[-4.84,-2.55],desk=([.20,-10.7] if ID=='A' else [-.30,-12.34]),key=[4.95,-2.42],mast=[4.78,3.02],cat=[2.19,1.47],shed=[-1.85,-.70])
if ID in ('I','J','K','M'): centers['desk']=[-1.95,-12.70]
spots={'roku-takeover':[-3.62,-2.0],'owl-os':([.20,-9.40] if ID=='A' else [-.22,-11.02]),'ring-unlock':[3.80,-2.70],'cat-finder':[3.80,2.25]}
if ID in ('I','J','K','M'): spots['owl-os']=[-.68,-12.30]
docks={'ai':[-3.354169299930291,-4.089329694435559],'about':[-.939838407012068,4.8303322778992275]}
scenic={'ai':[4.974228083244743,-4.0799848323243415],'about':[6.931985421350658,1.3487573444256944]}
outlook=[-1.62,-9.30] if ID=='A' else ([-2.68,-10.84] if ID in ('H','I','J','K','M') else [-2.03,-11.05])
bench=[-1.68,-9.83] if ID=='A' else ([-2.86,-11.49] if ID in ('H','I','J','K','M') else [-2.06,-11.66])
if ID in ('I','J','K','M'): outlook=[1.72,-13.65];bench=[2.48,-13.62]
if ID in ('K','M'): outlook=[1.53,-10.98];bench=[2.34,-11.50]
if ID=='M': outlook=[1.45,-10.95]
tower=[-1.0,-1.95]; shelf=[3.14,-6.78] if ID=='A' else ([5.62,-3.75] if ID in ('C','D','G','H','I','J','K','M') else [5.28,-5.20])
# A gentle single curve and B a longer folded ridge around the listening valley.
# A has a broad central summit. B deliberately visits a western saddle before
# rounding the north crest, expanding the emotional distance of the terminal.
keyH=.67
deskH=2.35 if ID=='A' else 2.80
p=lambda a,y=0:[*a,y]
yard=[-2.72,1.72,0]; meadow=[2.95,2.77,0]; key=p(spots['ring-unlock'],keyH); desk=p(spots['owl-os'],deskH)
lowRise=[meadow,p(spots['cat-finder']),[3.5,1.34,0],[3.34,.25,.13],[3.05,-.82,.39],[2.91,-1.75,.58],key]
if ID=='A':
 crest=[[2.42,-2.98,.73],[1.36,-3.88,1.00],[.50,-5.01,1.26],[-.24,-6.19,1.54],[-.49,-7.37,1.80],[-.10,-8.49,2.06],desk]
else:
 crest=[[2.38,-2.98,.73],[1.35,-3.82,.99],[.10,-4.92,1.26],[-.96,-6.17,1.56],[-1.42,-7.60,1.89],[-1.38,-9.00,2.17],[-.87,-10.12,2.48],[-.36,-10.69,2.66],desk]
# Each morphology carries its own playable itinerary. Instrument follows the
# sheltered inside of the eastern cut; Seed crosses the fork between the
# root-side court and terminal frond with a softer oscillating climb.
if ID in ('C','G','H','I','J','K','M'):
 crest=[[2.38,-2.98,.73],[1.42,-3.82,.99],[.12,-4.92,1.26],[-.96,-6.17,1.56],[-1.42,-7.60,1.89],[-1.38,-9.00,2.17],[-.87,-10.12,2.48],[-.36,-10.69,2.66],desk]
if ID in ('I','J','K','M'):
 crest=crest[:-1]+[[-.22,-11.02,deskH],desk]
if ID=='D':
 crest=[[2.38,-2.98,.73],[1.03,-3.80,.99],[-.35,-4.68,1.26],[-1.05,-6.04,1.56],[-.77,-7.52,1.89],[-.55,-8.91,2.17],[-.83,-10.02,2.48],[-.43,-10.66,2.66],desk]
paths=[
 [p(perch),[-3.72,2.63,0],yard,[-.9,2.10,0],[1.15,2.58,0],meadow],
 [yard,[-3.78,.55,0],[-3.46,-.72,0],p(spots['roku-takeover'])],
 [yard,[-2.28,.88,0],[-2.13,.14,0]],
 lowRise+crest,
 [p(perch),[-2.75,3.92,0],[-1.9,4.35,0],p(docks['about'])],
 [p(spots['roku-takeover']),[-2.78,-2.68,0],[-2.78,-3.52,0],p(docks['ai'])],
 [p(spots['cat-finder']),[4.72,1.66,0],[5.75,1.35,0],p(scenic['about'])],
 [key,[3.78,-3.46,keyH],p(scenic['ai'],keyH)],
 ([desk,[.36,-12.14,deskH],[1.37,-12.08,deskH],[1.55,-11.56,deskH],p(outlook,deskH)] if ID=='K' else [desk,[.06,-13.16,deskH],[1.38,-13.18,deskH],[1.42,-12.05,deskH],p(outlook,deskH)] if ID=='M' else [desk,[.34,-12.07,deskH],[.95,-12.42,deskH],p(outlook,deskH)] if ID in ('I','J','K','M') else ([desk,[-1.26,-10.84,deskH],p(outlook,deskH)] if ID=='H' else [desk,p(outlook,deskH)])),
 ([p(scenic['ai'],keyH),[4.22,-4.63,keyH],[3.40,-4.88,keyH],[3.05,-5.84,keyH],[3.60,-6.30,keyH],p(shelf,keyH)] if ID=='A' else ([p(scenic['ai'],keyH),[5.24,-3.96,keyH],p(shelf,keyH)] if ID in ('C','D','G','H','I','J','K','M') else [p(scenic['ai'],keyH),[5.14,-4.67,keyH],p(shelf,keyH)]))]
# G preserves every F/C main centerline and adds only a short sheltered
# maintenance nook spur, adjacent to the natural crossing exit.
if ID in ('G','H','I','J','K','M'): paths.append([[-1.38,-9.0,2.17],[-1.72,-9.25,2.55],[-1.81,-9.43,2.64]])
# Exact rendered station footprints at least preserve the old maximum enclosure.
pads=[]
def circle(name,c,r,h):
 # J protects the painted footprint and its extra .045u physical foot radius.
 # Paint remains exactly the old visual radius; only true foundation expands.
 paintR=r
 if ID in ('J','K','M') and name in ('atlas','key','bench'):r+=(.18 if name in ('atlas','key') else .10)
 if ID in ('K','M') and name=='atlas':r+=.025
 if ID in ('K','M') and name=='survey':r+=.08
 a=np.arange(28)*2*np.pi/28
 pads.append(dict(id=name,poly=np.column_stack([c[0]+r*np.cos(a),c[1]+r*np.sin(a)]),h=h+.02,paintR=paintR))
for name,c,r,h in [('tv',centers['tv'],1.32,0),('shed',centers['shed'],1.32,0),('tower',tower,.79,0),('atlas',[2.95,3.55],1.65,0),('atlas-edge',[3.3,2.7],1.1,0),('cat',centers['cat'],.66,0),('mast',centers['mast'],1.15,0),('key',centers['key'],1.23,keyH),('key-ring',spots['ring-unlock'],.28,keyH),('desk',centers['desk'],1.29,deskH),('desk-ring',spots['owl-os'],.23,deskH),('bench',bench,.63,deskH),('outlook',outlook,.56,deskH),('arrival',perch,.67,0),('ai-dock',docks['ai'],.64,0),('home-dock',docks['about'],.64,0),('ai-scenic',scenic['ai'],.64,keyH),('home-scenic',scenic['about'],.64,0),('listening-shelf',shelf,.46,keyH)]:
 circle(name,c,r,h)
if ID in ('K','M'): circle('survey',[2.39,-10.98],.37,deskH)
if ID=='M':
 # The working court's actual native floor is one solid plane.  The painted
 # little centre mark is not its boundary; separate laid slabs follow this
 # exact polygon rather than extending over an unsupported slope.
 pads.append(dict(id='survey-room',poly=np.array([[.18,-13.32],[2.45,-13.32],[2.91,-12.84],[2.91,-10.48],[2.62,-10.20],[.42,-10.20],[.18,-10.45]]),h=deskH+.02,paintR=.04))
if ID in ('G','H','I','J','K','M'): circle('calibration-alcove',[-2.18,-9.48],.40,(2.57 if ID in ('I','J','K','M') else 2.69))
# include actual Atlas rectangle exactly; all samples along cat replay stay h0.
def shape(t):
 wrap=lambda a: np.arctan2(np.sin(a),np.cos(a))
 base=1+.13*np.cos(2*(t+.33))+.070*np.cos(3*(t-.54))+.035*np.sin(4*t)-.12*np.exp(-(wrap(t-1.63)/.37)**2)+.052*np.exp(-(wrap(t-1.76)/.35)**2)
 # Broad tapering headland rather than island-wide scaling.
 if ID=='A':return base+.67*np.exp(-(wrap(t+1.57)/.58)**2)+.12*np.exp(-(wrap(t+1.93)/.48)**2)
 if ID in ('C','G','H','I','J','K','M'):
  # Instrument's open eastern throat: a genuine cut-out in the supporting terrain,
  # between the Key court and the high cantilever, not a painted depression.
  return base+(.15*np.exp(-(wrap(t+1.39)/.29)**2) if ID in ('I','J','K','M') else 0)+(.035*np.exp(-(wrap(t+.43)/.22)**2)+.035*np.exp(-(wrap(t-.88)/.26)**2)+.023*np.exp(-(wrap(t+1.41)/.22)**2) if ID in ('J','K','M') else 0)+(.10*np.exp(-(wrap(t+1.34)/.18)**2)+.024*np.exp(-(wrap(t-.88)/.22)**2) if ID in ('K','M') else 0)+(.04*np.exp(-(wrap(t+1.29)/.17)**2) if ID=='M' else 0)+.99*np.exp(-(wrap(t+1.57)/.59)**2)+.31*np.exp(-(wrap(t+1.94)/.42)**2)-.64*np.exp(-(wrap(t+1.00)/.19)**2)+.13*np.exp(-(wrap(t+.53)/.23)**2)
 if ID=='D':
  # Branching seed silhouette: stout maker root, Listening seed lobe, and rising
  # terminal frond, pinched at the separations between actual stations.
  return base+.025+.94*np.exp(-(wrap(t+1.62)/.47)**2)+.36*np.exp(-(wrap(t+1.93)/.38)**2)+.46*np.exp(-(wrap(t+2.78)/.32)**2)+.48*np.exp(-(wrap(t-.55)/.45)**2)-.28*np.exp(-(wrap(t+1.01)/.21)**2)-.19*np.exp(-(wrap(t-2.00)/.22)**2)
 return base+.90*np.exp(-(wrap(t+1.50)/.67)**2)+.26*np.exp(-(wrap(t+1.94)/.44)**2)
angles=np.arange(160)*2*np.pi/160
O=np.column_stack([np.cos(angles),np.sin(angles)])*(R*.99*shape(angles))[:,None]
S=np.array([(a,b) for r in paths for a,b in zip(r,r[1:])]); A=S[:,0,:2];B=S[:,1,:2];V=B-A; L2=np.sum(V*V,1)
def near(p):
 p=np.array(p);u=np.clip(np.sum((p[:,None,:]-A)*V,axis=2)/L2,0,1);d=np.linalg.norm(p[:,None,:]-A-u[:,:,None]*V,axis=2);m=d.min(1);w=np.exp(-((d-m[:,None])/.24)**2);h=(w*(S[:,0,2]+u*(S[:,1,2]-S[:,0,2]))).sum(1)/w.sum(1)
 return m,h
def inside(p,poly):
 x,z=np.array(p).T;out=np.zeros(len(p),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])<1e-10:continue
  out^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return out
def signed(p,poly):
 p=np.array(p);a=poly;b=np.roll(poly,-1,axis=0);v=b-a;u=np.clip(np.sum((p[:,None,:]-a)*v,2)/np.sum(v*v,1),0,1);d=np.linalg.norm(p[:,None,:]-a-u[:,:,None]*v,axis=2).min(1);return np.where(inside(p,poly),-d,d)
def smooth(t):
 t=np.clip(t,0,1);return t*t*(3-2*t)
# A topographic outline field sets deliberate shoulder and terrace contours;
# path constraints then cut the actual grade. No raised road sheets.
if ID=='A':
 shelves=[dict(poly=[[-3.10,-8.2],[-2.70,-11.85],[.10,-12.60],[2.15,-11.55],[2.05,-9.05],[.7,-8.22]],h=deskH,w=.82),dict(poly=[[2.80,-1.45],[5.65,-1.7],[6.15,-3.35],[4.3,-4.46],[2.6,-3.55]],h=keyH,w=.55),dict(poly=[[-1.85,-4.9],[-.3,-5.0],[1.7,-6.0],[1.9,-8.2],[-1.55,-8.05]],h=1.5,w=1.0)]
else:
 shelves=[dict(poly=[[-3.46,-10.75],[-3.05,-12.55],[-1.35,-13.64],[1.30,-13.70],[1.55,-11.60],[.60,-10.45],[-1.15,-10.15]],h=deskH,w=.76),dict(poly=[[-4.06,-7.40],[-3.96,-9.90],[-3.15,-10.95],[-2.52,-10.22],[-2.80,-7.38]],h=2.58,w=.56),dict(poly=[[-2.6,-7.3],[-2.8,-10.0],[-1.4,-10.8],[1.0,-9.4],[.8,-7.25]],h=2.15,w=.85),dict(poly=[[2.85,-1.44],[5.62,-1.6],[6.2,-3.3],[4.45,-4.43],[2.4,-3.8]],h=keyH,w=.68),dict(poly=[[-1.9,-4.4],[-.75,-5.75],[.1,-6.65],[.82,-5.2],[.60,-3.9]],h=1.18,w=.86)]
if ID in ('C','G','H','I','J','K','M'):
 shelves.extend([dict(poly=[[-3.20,-10.2],[-2.80,-12.8],[.7,-13.45],[1.20,-11.5],[-.25,-10.15]],h=deskH,w=.45), dict(poly=[[-3.95,-7.4],[-3.7,-9.3],[-2.45,-9.6],[-2.1,-7.4]],h=2.5,w=.5)])
if ID=='D':
 shelves.extend([dict(poly=[[-5.9,-3.1],[-4.5,-4.4],[-3.9,-3.7],[-4.0,-1.5],[-5.4,-1.4]],h=.22,w=.64), dict(poly=[[4.7,2.3],[6.0,2.8],[6.1,4.8],[4.1,4.8]],h=.15,w=.7)])
if ID in ('G','H','I','J','K','M'):
 shelves.extend([dict(poly=[[6.10,-2.88],[6.60,-3.04],[6.92,-2.58],[6.68,-1.42],[6.23,-1.45]],h=1.10,w=.48),dict(poly=[[2.28,5.11],[3.20,5.30],[4.30,5.06],[4.76,4.85],[4.80,5.55],[3.25,5.79],[2.22,5.60]],h=.78,w=.32)])
if ID in ('H','I','J','K','M'):
 shelves.extend([dict(poly=[[-4.05,-6.9],[-3.95,-8.8],[-3.50,-9.20],[-2.75,-8.7],[-2.60,-7.05],[-3.2,-6.60]],h=2.05,w=.71),dict(poly=[[.08,-6.85],[1.25,-6.75],[1.41,-8.54],[.83,-9.18],[.08,-8.84],[-.16,-7.40]],h=2.12,w=.68)])
if ID in ('I','J','K','M'):
 shelves.append(dict(poly=[[-3.43,-10.67],[-3.32,-13.54],[-1.55,-14.51],[1.82,-14.28],[3.02,-12.80],[2.42,-10.94],[.45,-10.28]],h=deskH,w=.53))
if ID in ('K','M'):
 # Native survey court extends from the upper shoulder, not a suspended stage.
 shelves.append(dict(poly=[[.70,-12.48],[2.59,-12.20],[2.84,-11.53],[2.46,-10.85],[1.72,-10.55],[.62,-10.78]],h=deskH,w=.48))
def design_surface(p):
 p=np.array(p);h=np.full(len(p),.02)
 for c in shelves:
  d=signed(p,np.array(c['poly']));h=np.maximum(h,.02+c['h']*smooth((c['w']-d)/c['w']))
 # outside walk route a raised rim/cut creates real geological distance.
 dist,rh=near(p);w=smooth((1.37-dist)/.45);h=h*(1-w)+(.02+rh)*w
 for pad in pads:
  d=signed(p,pad['poly']);wp=smooth((.24-d)/.24);h=h*(1-wp)+pad['h']*wp
 return h,dist
def sample_poly(poly,step):
 return np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/step)+1))[:-1] for a,b in zip(poly,np.roll(poly,-1,axis=0))])
parts=[O]
# Dense constrained pad boundary and actual width foot probes.
for pad in pads:
 poly=pad['poly'];parts.append(poly);parts.append(np.array([poly.mean(0)]));mn=poly.min(0);mx=poly.max(0);step=.15 if ID=='M' and pad['id']=='survey-room' else .25
 if ID=='M' and pad['id']=='survey-room':parts.append(sample_poly(poly,.075))
 g=np.array([(x,z) for x in np.arange(mn[0],mx[0],step) for z in np.arange(mn[1],mx[1],step)]);parts.append(g[inside(g,poly)])
for r in paths:
 for a,b in zip(r,r[1:]):
  a,b=np.array(a[:2]),np.array(b[:2]);v=b-a;L=np.linalg.norm(v);n=np.array([-v[1],v[0]])/L
  line=np.linspace(a,b,max(2,math.ceil(L/.29)+1));parts.extend([line+n*w for w in [-.98,-.72,-.42,0,.42,.72,.98]])
for c in shelves:parts.append(sample_poly(np.array(c['poly']),.46))
grid=np.array([(x,z) for z in np.arange(O[:,1].min(),O[:,1].max(),.60) for x in np.arange(O[:,0].min(),O[:,0].max(),.60)]);d,_=near(grid);parts.append(grid[d>1.08])
points=np.vstack(parts);points=points[inside(points,O)|(abs(signed(points,O))<1e-7)]
# Stable dedup first preserves authored boundary and physical pad corners.
keep=[];bins=set()
for p in points:
 k=tuple(np.round(p/.042).astype(int))
 if k not in bins:bins.add(k);keep.append(p)
points=np.array(keep);tri=Delaunay(points);F=tri.simplices.copy();mid=points[F].mean(1);F=F[inside(mid,O)];area=np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]);F=F[np.abs(area)>1e-10];cross=np.cross(points[F[:,1]]-points[F[:,0]],points[F[:,2]]-points[F[:,0]]);F[cross>0]=F[cross>0][:,[0,2,1]]
h,d=design_surface(points);locked=np.zeros(len(points),bool)
for pad in pads:
 m=signed(points,pad['poly'])<1e-7
 if np.any(locked&m & (abs(h-pad['h'])>1e-5)):raise RuntimeError('Independent pad overlap '+pad['id'])
 h[m]=pad['h'];locked|=m
cf=F[d[F].min(1)<.79];active=np.unique(cf);N=len(active);ids=np.full(len(points),-1);ids[active]=np.arange(N)
if os.environ.get('WS_DIAG'):
 E=np.unique(np.sort(np.concatenate([cf[:,[0,1]],cf[:,[1,2]],cf[:,[2,0]]]),axis=1),axis=0);e=np.linalg.norm(points[E[:,0]]-points[E[:,1]],axis=1);a,b=ids[E[:,0]],ids[E[:,1]];graph=coo_matrix((np.r_[e,e],(np.r_[a,b],np.r_[b,a])),shape=(N,N)).tocsr()
 for p0 in pads:
  v0=ids[active[signed(points[active],p0['poly'])<1e-7]]
  if not len(v0):continue
  ds=dijkstra(graph,directed=False,indices=v0,min_only=True)
  for p2 in pads:
   if p2['h']<=p0['h']+.001:continue
   v1=ids[active[signed(points[active],p2['poly'])<1e-7]]
   if not len(v1):continue
   mn=float(ds[v1].min());req=(p2['h']-p0['h'])/.245
   if mn<req+.95:print('PAD CONFLICT',p0['id'],p2['id'],round(mn,3),round(req,3))
 raise SystemExit(0)
xy=points[cf];mat=np.stack([xy[:,1]-xy[:,0],xy[:,2]-xy[:,0]],axis=1);G=np.linalg.inv(mat) @ np.array([[-1,1,0],[-1,0,1]])
angles=np.arange(16)*2*np.pi/16;dirs=np.column_stack([np.cos(angles),np.sin(angles)]);rows=[];cols=[];vals=[];rhs=[]
limit=.245*math.cos(math.pi/16)
for j,f in enumerate(cf):
 for direction in dirs:
  k=len(rhs);rhs.append(limit);coef=direction@G[j];rows.extend([k]*3);cols.extend(ids[f].tolist());vals.extend(coef.tolist())
target=h[active].copy();weights=np.where(d[active]<.12,40,np.where(d[active]<.74,10,2.))
for i,t in enumerate(target):
 for a in [1.,-1.]:
  k=len(rhs);rows.extend([k,k]);cols.extend([i,N+i]);vals.extend([a,-1.]);rhs.append(a*t)
M=coo_matrix((vals,(rows,cols)),shape=(len(rhs),2*N)).tocsr();bounds=[(float(h[i]),float(h[i])) if locked[i] else (.02,3.2) for i in active]+[(0,None)]*N
print('LP',ID,len(cf),'faces',N,'vertices',int(locked[active].sum()),'fixed',flush=True)
res=linprog(np.r_[np.zeros(N),weights],A_ub=M,b_ub=np.array(rhs),bounds=bounds,method='highs',options={'time_limit':85,'presolve':True})
if not res.success:raise RuntimeError('INFEASIBLE '+str(res.message))
h[active]=res.x[:N]
# Top and rocky underside share every boundary vertex; separate draw for collision.
top=np.column_stack([points[:,0],h,points[:,1]])
count=Counter(tuple(sorted((int(a),int(b)))) for f in F for a,b in zip(f,np.roll(f,-1)))
boundary=[(int(a),int(b)) for f in F for a,b in zip(f,np.roll(f,-1)) if count[tuple(sorted((int(a),int(b))))]==1]
links=dict(boundary);assert len(links)==len(boundary);first=next(iter(links));loop=[first];k=links[first]
while k!=first and len(loop)<=len(links):loop.append(k);k=links[k]
assert k==first and len(loop)==len(links)
verts=top.tolist();faces=F.tolist();n=len(loop);rings=[]
for scale,y in [(1.0,-.34),(.89,-1.55),(.62,-3.8),(.25,-6.3)]:
 rr=[]
 for i in loop:
  p=top[i];u=scale+.022*np.sin(p[0]*.78+p[2]*.58);yy=y+.16*np.sin(p[0]*.78-p[2]*.53)
  if ID in ('C','G','H','I','J','K','M'):
   # A wide lip at the terminal with an unmistakably undercut support profile.
   # This is the sealed terrain boundary, not a second cosmetic platform.
   f=float(smooth((-p[2]-6.0)/3.5))
   if scale==1.0:yy=(1-f)*yy+f*(p[1]-.42)
   if scale==.89:u-=.17*f;yy+=.34*f
   if scale==.62:u-=.115*f
  if ID=='D':
   # Branching lobes taper lower as individual roots, not a uniform cone.
   t=math.atan2(p[2],p[0]);f=float(.5+.5*math.cos(3*(t+.4)))
   if scale==.89:u+=.035*f
   if scale==.62:yy-=.38*f;u+=.035*f
  rr.append(len(verts));verts.append([p[0]*u,yy,p[2]*u])
 rings.append(rr)
for upper,lower in zip([loop,*rings],rings):
 for j in range(n):
  k=(j+1)%n;faces.extend([[upper[k],upper[j],lower[j]],[upper[k],lower[j],lower[k]]])
c=len(verts);verts.append([.2,-7.3,-1.9])
for j in range(n):faces.append([rings[-1][(j+1)%n],rings[-1][j],c])
verts=np.array(verts);faces=np.array(faces)
assert all(x==2 for x in Counter(tuple(sorted((int(a),int(b)))) for f in faces for a,b in zip(f,np.roll(f,-1))).values())
# Exactly sample actual top triangles, including all shoulders and station support.
valid={tuple(sorted(f)) for f in F}
def query(p):
 p=np.array(p);k=tri.find_simplex(p);q=np.full(len(p),np.nan)
 for i,j in enumerate(k):
  if j<0 or tuple(sorted(tri.simplices[j])) not in valid:continue
  b=tri.transform[j,:2]@(p[i]-tri.transform[j,2]);b=np.r_[b,1-b.sum()];q[i]=b@h[tri.simplices[j]]
 return q
total=miss=0;maxGrade=0;maxPeak=None
for i,r in enumerate(paths):
 for a,b in zip(r,r[1:]):
  a=np.array(a[:2]);b=np.array(b[:2]);v=b-a;L=np.linalg.norm(v);n0=np.array([-v[1],v[0]])/L;line=np.linspace(a,b,math.ceil(L/.06)+1);delta=L/(len(line)-1)
  for off in [0,-.35,.35,-.68,.68]:
   q=query(line+n0*off);total+=len(q);miss+=int(np.isnan(q).sum());g=np.nanmax(np.abs(np.diff(q))/delta)
   if g>maxGrade:maxGrade=float(g);maxPeak=[i,off,line[int(np.nanargmax(np.abs(np.diff(q))))].tolist()]
report={'id':ID,'level':{'key':keyH,'desk':deskH},'topTriangles':int(len(F)),'closedTriangles':int(len(faces)),'vertices':int(len(verts)),'sampleCount':total,'missingSamples':miss,'maxGrade':maxGrade,'maxGradeAt':maxPeak,'outlineArea':abs(float(np.cross(O,np.roll(O,-1,axis=0)).sum()/2)),'storyPathLength':float(sum(np.linalg.norm(np.array(b[:2])-np.array(a[:2])) for a,b in zip(paths[3],paths[3][1:]))),'supportPads':[]}
for pad in pads:
 poly=pad['poly'];q=query(np.vstack([poly,poly.mean(0)]));report['supportPads'].append(dict(id=pad['id'],h=pad['h'],min=float(np.nanmin(q)),max=float(np.nanmax(q)),missing=int(np.isnan(q).sum())))
print(json.dumps(report,indent=2))
assert miss==0 and maxGrade<.28
assert max(p['missing'] for p in report['supportPads'])==0
enc=lambda a:base64.b64encode(np.asarray(a).tobytes()).decode()
padsJS=[dict(a=pad['poly'].mean(0).tolist(),b=pad['poly'].mean(0).tolist(),r=pad.get('paintR',float(np.max(np.linalg.norm(pad['poly']-pad['poly'].mean(0),axis=1)))),h=pad['h']-.02) for pad in pads]
d={'perch':perch,'centers':centers,'spots':spots,'docks':docks,'scenic':scenic,'outlook':outlook,'bench':bench,'tower':tower,'lowerShelf':shelf,'level':{'low':0,'key':keyH,'desk':deskH},'paths':paths,'pads':padsJS,'positions':enc(verts.astype(np.float32)),'topIndices':enc(F.astype(np.uint16)),'sideIndices':enc(faces[len(F):].astype(np.uint16)),'R':float(np.max(np.linalg.norm(points,axis=1))+.3),'report':report}
(ROOT/('assets/world/workshop-terrain-study-'+ID+'.js')).write_text('// Generated from editable study-tinkering-landscape.py\nexport const WORKSHOP_STUDY='+json.dumps(d,separators=(',',':'))+';\n')
