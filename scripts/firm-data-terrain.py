"""Selective E->F grade repair. Keep exact previously validated route and
model foundation vertices fixed. Regrade moderate walkable-looking turf and
foundation shoulders; leave extreme ravine/rock facets for explicit stone
and physical barrier. Original topology, XZ positions and sky cuts remain."""
import json,base64,math,copy
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
ROOT=Path(__file__).resolve().parents[1];DIR=Path('/tmp/wren-data-morphology-offline')
P=json.loads((ROOT/'scripts/data-morphology-plan.json').read_text());D=P['E']
# Reconstruct the exact shipped native mesh, not an ephemeral render or
# a high-precision intermediate. This matches the JavaScript Float32 support.
m=json.loads((ROOT/'assets/world/data-morphology-E-mesh.js').read_text().split('DATA_MORPHOLOGY_MESH_E=',1)[1].rstrip(';\n'))
V=np.frombuffer(base64.b64decode(m['positions']),dtype=np.float32).astype(float).reshape(-1,3);F=np.frombuffer(base64.b64decode(m['faces']),dtype=np.uint16).astype(int).reshape(-1,3);o={'topCount':m['topCount'],'outline':D['outline']}
top=F[:o['topCount']];N=top.max()+1;points=V[:N,[0,2]];h=V[:N,1].copy();V0=V.copy()
def seg(p,a,b):
 a,b=np.asarray(a[:2]),np.asarray(b[:2]);v=b-a;u=np.clip(np.sum((p-a)*v,1)/np.dot(v,v),0,1);return np.linalg.norm(p-a-v*u[:,None],axis=1)
def nearRoutes(p):return np.minimum.reduce([seg(p,a,b) for r in D['routes'] for a,b in zip(r['p'],r['p'][1:])])
def nearStream(p):return np.minimum.reduce([seg(p,a,b) for a,b in zip(D['stream'],D['stream'][1:])])
rd=nearRoutes(points);sd=nearStream(points);xyz=points[top];mat=np.stack([xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]],axis=1);inv=np.linalg.inv(mat);G=inv@np.array([[-1,1,0],[-1,0,1]]);grad=np.einsum('ijk,ik->ij',G,h[top]);sl=np.linalg.norm(grad,axis=1);area=np.abs(np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]))*.5
# Protect every complete triangle touching the old .86u graded corridors:
# exact authored route vertices and shoulder support remain unchanged.
fixed=np.zeros(N,bool);oldRoute=rd[top].min(1)<.86;fixed[np.unique(top[oldRoute])]=True
# Exact actual model and ring foundations, including all city rectangles.
padDist=np.full(N,99.)
def circle(q,r):
 global padDist
 d=np.linalg.norm(points-np.array(q[:2]),axis=1)-r;padDist=np.minimum(padDist,d);fixed[d<=.00001]=True
def rect(q,w,z):
 global padDist
 dx=np.abs(points[:,0]-q[0])-w;dz=np.abs(points[:,1]-q[1])-z;d=np.hypot(np.maximum(dx,0),np.maximum(dz,0))+np.minimum(np.maximum(dx,dz),0);padDist=np.minimum(padDist,d);fixed[d<=.00001]=True
for s in D['stations']:circle(s['pos'],s['r']+.06);circle(s['ring'],.37)
for c in D['city'].values():rect(c['to'],c['half'][0]+.04,c['half'][1]+.04)
circle(D['fraud'],.42);circle(D['park'],1.06);circle(D['parkRing'],.39);circle(D['perch'],.74)
for q in [*D['docks'].values(),*D['scenicDocks'].values()]:circle(q,.55)
for x in [-1.17,1.53]:circle([x,5.18],.31)
# The stream, springline and existing physical retaining foundation remain
# exact. Preserve all nearby triangles, not just centerline of the water.
streamTri=sd[top].min(1)<.53;fixed[np.unique(top[streamTri])]=True
# Explicit target: all moderate turf <=.95, and near-pad shoulder faces
# beside exact foundations regardless of previous slope; all existing safe
# terrain must remain safe. Existing steep cliff faces are not made false
# walkable. Shared vertices can move to smooth their transition.
miny=h[top].min(1);mid=xyz.mean(1);padNear=padDist[top].min(1)<.18
want=(miny>=-.045)&~streamTri&~oldRoute&((sl<=.95)|padNear)
actors=np.where(want)[0];K=len(actors);rows=[];cols=[];data=[];rhs=[]
# Slack per face is allowed only to expose physically incompatible grade
# constraints, never hide it. High penalty per projected area, plus stronger
# preference preserving already safe actual turf.
dirs=np.column_stack([np.cos(np.arange(16)*math.tau/16),np.sin(np.arange(16)*math.tau/16)])
cap=.625*math.cos(math.pi/16)
for k,j in enumerate(actors):
 face=top[j]
 for d in dirs:
  row=len(rhs);rhs.append(cap);co=d@G[j];rows.extend([row]*4);cols.extend([*face,2*N+k]);data.extend([*co,-1.])
for i,y in enumerate(h):
 for sign in [1.,-1.]:
  row=len(rhs);rhs.append(sign*y);rows.extend([row,row]);cols.extend([i,N+i]);data.extend([sign,-1.])
M=coo_matrix((data,(rows,cols)),shape=(len(rhs),2*N+K)).tocsr()
obj=np.r_[np.zeros(N),np.ones(N),np.maximum(area[actors],.006)*2200]
bounds=[(float(y),float(y))if fixed[i]else(-.02,2.4)for i,y in enumerate(h)]+[(0,None)]*(N+K)
print('LP',N,'top points',len(top),'triangles',fixed.sum(),'fixed',K,'target faces',len(rhs),'constraints',flush=True)
res=linprog(obj,A_ub=M,b_ub=np.array(rhs),bounds=bounds,method='highs',options={'time_limit':95})
if not res.success:raise RuntimeError(res.message)
y=res.x[:N];V[:N,1]=y;after=np.linalg.norm(np.einsum('ijk,ik->ij',G,y[top]),axis=1);delta=abs(y-h)
assert np.max(delta[fixed])<1e-8
proj=area.sum();steep=(sl>.65)&(miny>=-.045)&~streamTri;new=(after>.65)&(y[top].min(1)>=-.045)&~streamTri
stats={'topProjectedArea':float(proj),'oldUnsupportedSlopeAreaExcludingRavine':float(area[steep].sum()),'newUnsupportedSlopeAreaExcludingRavine':float(area[new].sum()),'oldModerateArea':float(area[(sl>.65)&(sl<=.95)&~streamTri].sum()),'newModerateArea':float(area[(after>.65)&(after<=.95)&~streamTri].sum()),'fixedVertices':int(fixed.sum()),'changedVertices':int((delta>1e-5).sum()),'maxHeightAdjustment':float(delta.max()),'maxFixedHeightChange':float(delta[fixed].max()),'targetFaces':K,'slackFaceCount':int((res.x[2*N:]>1e-5).sum()),'routeFaceMaxSlope':float(after[oldRoute].max())}
print(json.dumps(stats,indent=2),flush=True)
# Same closed manifold, same XZ topology, full physical cut remains.
tri=V[F];normal=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);inc=Counter(tuple(sorted(e))for f in F for e in zip(f,np.roll(f,-1)));assert all(q==2 for q in inc.values()) and (normal[:len(top),1]>0).all() and np.linalg.norm(normal,axis=1).min()>1e-10
dst=DIR/'F';dst.mkdir(exist_ok=True);(dst/'geometry.json').write_text(json.dumps({'positions':V.tolist(),'faces':F.tolist(),'topCount':len(top),'outline':o['outline']}));(dst/'firm-report.json').write_text(json.dumps(stats,indent=2))
encode=lambda a:base64.b64encode(a.tobytes()).decode();data={'positions':encode(V.astype(np.float32)),'faces':encode(F.astype(np.uint16)),'topCount':len(top)}
(ROOT/'assets/world/data-morphology-F-mesh.js').write_text('// Original selective grade repair: scripts/firm-data-terrain.py\nexport const DATA_MORPHOLOGY_MESH_F='+json.dumps(data,separators=(',',':'))+';\n')

# Preserve exact E and derive F flag from it when regenerating the local source.
P['F']=copy.deepcopy(D);P['F']['id']='F';P['F']['name']='Chesapeake Data Delta / Firm Native Terrain';P['F']['firmNativeTerrain']=True
(ROOT/'scripts/data-morphology-plan.json').write_text(json.dumps(P,indent=2))
(ROOT/'assets/world/data-morphology-plan.js').write_text('// Original physical blockout and F support: scripts/plan-data-morphology.py, scripts/firm-data-terrain.py\nexport const DATA_MORPHOLOGY_PLANS='+json.dumps(P,separators=(',',':'))+';\n')
