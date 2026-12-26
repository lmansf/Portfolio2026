#!/usr/bin/env python3
"""Radically distinct landforms built around the verified physical project routes.
Original estuary / fault strata, not an office or genre costume."""
import json, math, copy, sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter,binary_fill_holes,label
ROOT=Path(__file__).resolve().parent.parent
P=json.loads((ROOT/'scripts/data-estuary-plan.json').read_text())
step=.055;off=-12.4;N=math.ceil(24.8/step);x=off+(np.arange(N)+.5)*step;z=x
X,Z=np.meshgrid(x,z);pts=np.column_stack([X.ravel(),Z.ravel()]);R=np.hypot(X,Z);a=np.arctan2(Z,X)
Rold=10.4*(1+.075*np.cos(2*(a+.31))+.04*np.cos(3*(a-.65))+.028*np.sin(5*a-.3)-.10*np.exp(-((np.arctan2(np.sin(a+1.62),np.cos(a+1.62))/.24)**2)))*.985
oldMask=R<=Rold
def inside(p,poly):
 p=np.array(p);x,z=p.T;out=np.zeros(len(p),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])<1e-9:continue
  out^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return out
def disk(c,r):
 return (X-c[0])**2+(Z-c[1])**2 <=r*r
def ribbon(points,w):
 mask=np.zeros_like(X,dtype=bool)
 for aa,bb in zip(points,points[1:]):
  a,b=np.array(aa[:2]),np.array(bb[:2]);v=b-a;L=np.dot(v,v)
  t=np.clip(((X-a[0])*v[0]+(Z-a[1])*v[1])/max(1e-10,L),0,1)
  mask|=(X-a[0]-t*v[0])**2+(Z-a[1]-t*v[1])**2<=w*w
 return mask
def polygon(poly):return inside(pts,np.asarray(poly)).reshape(X.shape)
def boundary(mask):
 # Exact outer pixel boundary with directed edges followed once; diagonal
 # ambiguous grid vertices choose the most rightward turn to keep solid left.
 E={}
 for y,x in np.argwhere(mask):
  a,b,c,d=(int(x),int(y)),(int(x+1),int(y)),(int(x+1),int(y+1)),(int(x),int(y+1))
  for s,t,cond in [(a,b,y==0 or not mask[y-1,x]),(b,c,x==N-1 or not mask[y,x+1]),(c,d,y==N-1 or not mask[y+1,x]),(d,a,x==0 or not mask[y,x-1])]:
   if cond:E.setdefault(s,[]).append(t)
 loops=[]
 while E:
  start=next(iter(E));e=E[start].pop(0)
  if not E[start]:del E[start]
  prev=start;cur=e;loop=[start]
  while cur!=start:
   loop.append(cur)
   if cur not in E:raise RuntimeError('open raster boundary')
   arr=E[cur];v=(cur[0]-prev[0],cur[1]-prev[1])
   def angle(q):
    w=(q[0]-cur[0],q[1]-cur[1]);return math.atan2(v[0]*w[1]-v[1]*w[0],v[0]*w[0]+v[1]*w[1])
   k=max(range(len(arr)),key=lambda k:angle(arr[k]));n=arr.pop(k)
   if not arr:del E[cur]
   prev,cur=cur,n
   if len(loop)>N*N:raise RuntimeError('loop runaway')
  loops.append(np.array(loop,dtype=float))
 area=lambda pp:abs(np.cross(pp,np.roll(pp,-1,axis=0)).sum()/2)
 P=max(loops,key=area);P=off+P*step
 return P
def rdp(P,e):
 a,b=P[0],P[-1];v=b-a;d=np.linalg.norm(P-(a+np.clip(np.sum((P-a)*v,axis=1)/max(1e-10,np.dot(v,v)),0,1)[:,None]*v),axis=1)
 i=int(np.argmax(d))
 if d[i]<=e:return np.vstack([a,b])
 return np.vstack([rdp(P[:i+1],e)[:-1],rdp(P[i:],e)])
def simplify_closed(P,eps):
 # Split at opposite extrema, preserving a closed nondegenerate path.
 i=int(np.argmin(P[:,0]));P=np.roll(P,-i,axis=0);j=int(np.argmax(np.linalg.norm(P-P[0],axis=1)));Q=np.vstack([rdp(P[:j+1],eps)[:-1],rdp(np.vstack([P[j:],P[:1]]),eps)[:-1]])
 return Q
def chaikin(P):
 Q=np.roll(P,-1,axis=0);return np.vstack([.83*P+.17*Q,.17*P+.83*Q]).reshape(2,len(P),2).transpose(1,0,2).reshape(-1,2)
def metrics(Q):
 area=abs(np.cross(Q,np.roll(Q,-1,axis=0)).sum()/2);perim=np.linalg.norm(np.roll(Q,-1,axis=0)-Q,axis=1).sum()
 # convex hull area ratio measures genuine negative space.
 from scipy.spatial import ConvexHull
 hull=ConvexHull(Q);return {'area':float(area),'perimeter':float(perim),'compactness':float(perim*perim/(4*math.pi*area)),'convexity':float(area/hull.volume),'maxRadius':float(np.linalg.norm(Q,axis=1).max())}
def footprint(D,delta):
 M=np.zeros_like(X,dtype=bool)
 for r in D['routes']:
  w=1.45 if r['kind']=='main' else 1.18 if r['kind']=='dock' else 1.27
  M|=ribbon(r['p'],w)
 for s in D['stations']:
  M|=disk(s['pos'],s['r']+.65);M|=disk(s['ring'],1.10)
 for k,c in D['city'].items(): M|=disk(c['to'],math.hypot(*c['half'])+.65)
 M|=disk(D['park'],1.62)|disk(D['parkRing'],1.1)|disk(D['perch'],1.42)|disk(D['fraud'],1.35)
 for q in [*D['docks'].values(),*D['scenicDocks'].values()]:M|=disk(q,1.05)
 for x in [-1.17,1.53]:M|=disk([x,5.18],.69)
 # Core processing cliff anchors actual city rather than disconnected props.
 M|=polygon([[-4.65,-3.9],[-3.65,-5.35],[-.5,-4.8],[1.53,-3.9],[1.75,.8],[-.3,1.85],[-4.18,1.55],[-5.2,-.15]])
 if delta:
  # Deliberate asymmetrical reserves (reed fringe / mangrove roots), NOT
  # full broad court polygons. Channels separate source and forecast arms.
  for c in [(-7.8,-3.1,1.15),(-6.0,-6.25,.98),(7.15,-3.5,1.24),(-3.6,4.55,1.04),(2.4,7.0,.90),(7.25,2.4,.77)]:
   M|=disk(c[:2],c[2])
  # Sculpt the three genuine estuary mouths, leaving exact broad walkable
  # causeways as natural stone sills, not cosmetic paint or false collision.
  protect=np.zeros_like(M)
  for r in D['routes']:protect|=ribbon(r['p'],1.0 if r['kind']!='main' else 1.12)
  for st in D['stations']:protect|=disk(st['pos'],st['r']+.29)|disk(st['ring'],.75)
  for c in D['city'].values():protect|=disk(c['to'],math.hypot(*c['half'])+.32)
  protect|=disk(D['park'],1.34)|disk(D['parkRing'],.8)|disk(D['perch'],1.18)|disk(D['fraud'],.92)
  for c in [*D['docks'].values(),*D['scenicDocks'].values()]:protect|=disk(c,.87)
  for xx in [-1.17,1.53]:protect|=disk([xx,5.18],.46)
  cuts=[
    ([[-2.0,-10],[-1.9,-7.15],[-.75,-5.95],[.65,-4.65],[1.65,-3.6]],1.05),
    ([[11.5,2.9],[8.6,2.65],[6.7,2.4],[4.8,2.05],[4.35,.1],[4.27,-2.0],[4.13,-4.3],[4.32,-6.2]],.78),
    ([[-10.3,5.9],[-7.1,5.1],[-5.2,4.25],[-3.6,3.5],[-2.0,3.15]],.78),
    ([[9.8,6.8],[6.7,6.1],[5.8,4.95],[4.8,4.25],[3.8,3.8]],.74),
  ]
  carve=np.zeros_like(M)
  for line,w in cuts:carve|=ribbon(line,w)
  M=(M&~(carve&~protect))|protect
  if D['id']=='E':
   M|=disk([5.23,-6.30],1.05)|disk([5.8,-5.98],.9)
   M|=ribbon([[2.50,-1.8],[3.10,-3.52],[2.80,-4.80]],1.30)
  D['channels']=[{'points':line,'width':w} for line,w in cuts]
  # Protected bands keep the actual connected landmass; low sills can carry
  # streams in visible gullies on either side of each causeway.
  # Geographic bottlenecks remain supported; a soft edge creates coherent
  # eroded banks. All required pads/routes tested after smoothing.
  M=gaussian_filter(M.astype(float),2.0)>.50
 else:
  # Three broad slanted rock plates lean toward one another. Natural faults
  # have long edges and broken corners, unlike the scalloped living delta.
  # Islands still joined by actual rock bridges; no overlapping floor levels.
  P0=[[-6.2,5.7],[-4.85,7.8],[-1.0,8.3],[.8,8.1],[5.05,6.7],[5.9,4.8],[3.5,3.1],[.65,3.25],[-2.95,4.2]]
  P1=[[-8.7,1.1],[-8.4,-3.2],[-6.38,-6.75],[-4.1,-7.9],[-2.75,-6.1],[1.76,-4.3],[2.75,-.2],[-.1,2.1],[-5.75,3.4],[-7.6,2.8]]
  P2=[[4.7,3.15],[7.9,3.45],[9.5,1.25],[8.7,-2.7],[6.9,-6.6],[3.1,-8.35],[1.75,-6.45],[3.7,-3.2],[3.75,-.65]]
  for poly in [P0,P1,P2]:M|=polygon(poly)
  M=gaussian_filter(M.astype(float),1.0)>.50
 # Do not enlarge the outer bounds relative to previous review.
 M&=oldMask
 # Structural terrain is one connected land mass. Closed inland holes only
 # are filled; open estuary cuts remain.
 M=binary_fill_holes(M); lab,n=label(M)
 if n!=1:
  sizes=np.bincount(lab.ravel());keep=np.argmax(sizes[1:])+1
  print('components',n,'kept',sizes[keep], 'all',sizes[1:].tolist())
  M=lab==keep
 Q=simplify_closed(boundary(M),.13 if delta else .18)
 if delta:Q=chaikin(Q)
 # Need consistent orientation and non-self-intersecting boundary.
 return Q
def valid(D,Q):
 # Explicit route shoulders plus all model footprint sample rings within land.
 probes=[]
 for r in D['routes']:
  for a,b in zip(r['p'],r['p'][1:]):
   a,b=np.asarray(a[:2]),np.asarray(b[:2]);v=b-a;L=np.linalg.norm(v);n=np.array([-v[1],v[0]])/L;l=np.linspace(a,b,max(2,math.ceil(L/.07)+1))
   for w in [-.83,0,.83]:probes.append((r['id'],l+n*w))
 for s in D['stations']:
  t=np.linspace(0,math.tau,36,endpoint=False);r=s['r']+.16;q=np.array(s['pos'][:2])+np.c_[np.sin(t),np.cos(t)]*r;probes.append((s['id'],q))
 for name,q in D['city'].items():
  x,z=q['to'];w,d=q['half'];probes.append((name,np.array([[x-w-.1,z-d-.1],[x+w+.1,z-d-.1],[x+w+.1,z+d+.1],[x-w-.1,z+d+.1]])))
 for name,q in [('park',D['park']),*D['docks'].items(),*D['scenicDocks'].items()]:
  r=1.05 if name=='park' else .70;t=np.linspace(0,math.tau,36,endpoint=False);probes.append((name,np.array(q[:2])+np.c_[np.sin(t),np.cos(t)]*r))
 missing=[]
 for n,p in probes:
  q=inside(p,Q)
  if not q.all():missing.append((n,int((~q).sum()),p[~q][0].tolist()))
 return missing,sum(len(q) for _,q in probes)
opts={}
for a,b in [('D','B'),('L','A'),('E','B')]:
 d=copy.deepcopy(P[b]);d['id']=a;next(s for s in d['stations'] if s['id']=='patch-board')['pos'][:2]=[-6.34,-4.89];d['name']='Chesapeake Data Delta' if a=='D' else 'Folded Slate Fault' if a=='L' else 'Chesapeake Data Delta / Headwater Causeway'
 if a=='E':
  d['park']=[5.05,-.8,1.5];d['parkRing']=[7.10,-.65,1.5]
  new=[[6.45,-5.7,1.5],[6.85,-3.9,1.5],[7.3,-2.6,1.5],[7.10,-.65,1.5],[6.65,0,1.5],[6.0,1.0,1.5]]
  next(r for r in d['routes'] if r['id']=='forecast-campus')['p']=new
  # Actual approach ring is east of the park: scene now faces city/ravine,
  # not toward neighboring island hanging immediately behind the miniature.
  d['shelves'].append({'id':'arrival-ridge-reveal','h':.98,'poly':[[1.37,3.2],[1.61,2.4],[1.56,1.72],[1.85,1.38],[1.22,1.52],[1.12,2.25]],'kind':'green'})
  d['overlook']={'trail':[[2.64,-2.14],[3.10,-3.52],[2.80,-4.80]],'offset':.82,'name':'Confluence Causeway'}
  # Narrow carved, physically supported headwater rill. Its downstream
  # end spills down the exposed ravine to the cloud channel.
  d['stream']=[[4.21,-4.35,1.28],[4.20,-3.94,1.02],[4.18,-3.47,.77],[4.13,-2.91,.51],[3.98,-2.35,.23],[3.77,-1.87,-.02],[3.65,-1.40,-.24],[3.55,-.88,-.54],[3.56,-.45,-.83],[3.60,.0,-1.20]]
 Q=footprint(d,a!='L');d['outline']=Q.tolist();miss,num=valid(d,Q);d['morphology']=metrics(Q);d['morphology']['rawBoundaryProbes']=num;d['morphology']['rawBoundaryMissing']=miss
 print(a,d['name'],json.dumps(d['morphology'],indent=2),flush=True)
 opts[a]=d
(ROOT/'scripts/data-morphology-plan.json').write_text(json.dumps(opts,indent=2))
