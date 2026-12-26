"""Conforming adaptive native bed refinement; exact K upstream and bridge decks unchanged."""
from pathlib import Path
import json,base64,math,numpy as np
from scipy.spatial import cKDTree
R=Path(__file__).resolve().parents[1];p=R/'assets/world/data-oxbow-mesh.js';raw=Path('/tmp/wren-data-expansion-study/route-safe-mesh.js');a=json.loads(raw.read_text().split('DATA_OXBOW_MESH=',1)[1].rstrip(';\n'));V=np.frombuffer(base64.b64decode(a['positions']),np.float32).astype(float).reshape(-1,3).tolist();F=np.frombuffer(base64.b64decode(a['faces']),np.uint16).astype(int).reshape(-1,3).tolist()
pp=R/'assets/world/data-oxbow-plan.js';P=json.loads(Path('/tmp/wren-data-expansion-study/route-safe-plan.js').read_text().split('DATA_OXBOW_PLAN=',1)[1].rstrip(';\n'));C=P['oxbowChannel']
for q,y in zip(C,[.91,-.28,-.40,-.50,-.57,-.64,-.72,-.80,-.88,-.95,-1.05]):q[2]=y
segments=list(zip(C[1:],C[2:]));roads=[(x,y) for r in P['routes'] for x,y in zip(r['p'],r['p'][1:])]
def near(Q,segs):
 d=np.full(len(Q),99.);h=np.zeros(len(Q))
 for a,b in segs:
  ax,az,ay=a;bx,bz,by=b;vx,vz=bx-ax,bz-az;t=np.clip(((Q[:,0]-ax)*vx+(Q[:,1]-az)*vz)/(vx*vx+vz*vz or 1),0,1);dd=np.hypot(Q[:,0]-ax-t*vx,Q[:,1]-az-t*vz);m=dd<d;d[m]=dd[m];h[m]=(ay+t*(by-ay))[m]
 return d,h
groups=[F[:a['oldBedFaceStart']],F[a['oldBedFaceStart']:a['oldBedFaceEnd']],F[a['oldBedFaceEnd']:a['oldBridgeStart']],F[a['oldBridgeStart']:a['newBridgeStart']],F[a['newBridgeStart']:a['topCount']],F[a['topCount']:]]
initial=len(V)
for it in range(4):
 v=np.asarray(V);top=np.asarray(groups[0]+groups[1]+groups[2]);xyz=v[top][:,:,[0,2]];samples=np.concatenate([xyz,xyz.mean(1)[:,None,:],(xyz+np.roll(xyz,-1,axis=1))*.5],axis=1);d,_=near(samples.reshape(-1,2),segments);active=d.reshape(len(top),7).min(1)<1.5;edges={}
 for q in top[active]:
  for x,y in zip(q,np.roll(q,-1)):
   va,vb=v[x],v[y]
   mid=(va+vb)*.5;threshold=.22 if .2<mid[0]<3.5 and 7.0<mid[2]<11.5 else .64
   if math.hypot(va[0]-vb[0],va[2]-vb[2])<threshold:continue
   # Upstream protected bed must not be altered; subdivisions around outlet
   # are legal interpolation of unchanged existing planes.
   e=tuple(sorted((int(x),int(y))))
   if e not in edges:edges[e]=len(V);V.append(((va+vb)*.5).tolist())
 if not edges:break
 def split(q):
  a,b,c=q;m=[edges.get(tuple(sorted((a,b)))),edges.get(tuple(sorted((b,c)))),edges.get(tuple(sorted((c,a))))];n=sum(x is not None for x in m)
  if not n:return [q]
  if n==3:return [[a,m[0],m[2]],[m[0],b,m[1]],[m[2],m[1],c],[m[0],m[1],m[2]]]
  if n==1:
   while m[0] is None:a,b,c=b,c,a;m=m[1:]+m[:1]
   return [[a,m[0],c],[m[0],b,c]]
  while m[2] is not None:a,b,c=b,c,a;m=m[1:]+m[:1]
  return [[b,m[1],m[0]],[a,m[0],c],[m[0],m[1],c]]
 groups=[[q for t in g for q in split(t)] for g in groups]
 print('refinement',it+1,'edges',len(edges),flush=True)
V=np.asarray(V);top=np.asarray(groups[0]+groups[1]+groups[2]);ids=np.unique(top);Q=V[ids][:,[0,2]];d,h=near(Q,segments);rd,_=near(Q,roads)
# Actual channel width, narrow enough to preserve dry shoulder and court
# support. A real deck independently covers the only route intersection.
cross=np.array([-5.833333333,15.875]);deckNear=np.linalg.norm(Q-cross,axis=1)<2.6
mutable=(d<1.35)&((Q[:,1]>.04)|(Q[:,0]<0))&((rd>.95)|deckNear)&~((Q[:,0]>4.22)&(Q[:,1]<.55))
w=np.clip((1.35-d)/.57,0,1);new=V[ids,1]*(1-w)+(h-.105)*w
V[ids[mutable],1]=new[mutable]
# Verify closed manifold, topology winding, compact index.
F=np.asarray([q for g in groups for q in g]);E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);signed=np.where(E[:,0]<E[:,1],1,-1);K=np.sort(E,axis=1);uniq,inv,cnt=np.unique(K,axis=0,return_inverse=True,return_counts=True);bad=(cnt!=2)|(np.bincount(inv,weights=signed)!=0)
assert not bad.any(),int(bad.sum());assert len(V)<65536
a['oldBedFaceStart']=len(groups[0]);a['oldBedFaceEnd']=len(groups[0])+len(groups[1]);a['oldBridgeStart']=sum(map(len,groups[:3]));a['newBridgeStart']=sum(map(len,groups[:4]));a['topCount']=sum(map(len,groups[:5]));a['positions']=base64.b64encode(V.astype(np.float32).tobytes()).decode();a['faces']=base64.b64encode(F.astype(np.uint16).tobytes()).decode()
a['report'].update(vertices=len(V),faces=len(F),topCount=a['topCount'],streamAdaptiveVertices=len(V)-initial,streamGradeVertices=int(mutable.sum()),manifoldBad=0);p.write_text('export const DATA_OXBOW_MESH='+json.dumps(a,separators=(',',':'))+';\n');pp.write_text('export const DATA_OXBOW_PLAN='+json.dumps(P,separators=(',',':'))+';\n');Path('/tmp/wren-data-expansion-study/production-plan.json').write_text(json.dumps(P,indent=2));print(a['report'])
