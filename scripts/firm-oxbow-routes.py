"""Exact native route-grade correction. Preserve K protected source and both physical bridge meshes."""
import pathlib,json,base64,math,numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
R=pathlib.Path(__file__).resolve().parents[1];p=R/'assets/world/data-oxbow-mesh.js';a=json.loads(p.read_text().split('DATA_OXBOW_MESH=',1)[1].rstrip(';\n'));V=np.frombuffer(base64.b64decode(a['positions']),np.float32).astype(float).reshape(-1,3);F=np.frombuffer(base64.b64decode(a['faces']),np.uint16).astype(int).reshape(-1,3);P=json.loads(pathlib.Path('/tmp/wren-data-expansion-study/production-plan.json').read_text())
N=len(V);top=F[:a['topCount']];xyz=V[top][:,:,[0,2]];xy=V[:,[0,2]];h=V[:,1].copy();mid=xyz.mean(1);matrix=np.stack([xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0]],axis=1);det=np.linalg.det(matrix);val=np.abs(det)>1e-9;G=np.zeros((len(top),2,3));G[val]=np.linalg.inv(matrix[val])@np.array([[-1,1,0],[-1,0,1]]);sl=np.linalg.norm(np.einsum('ijk,ik->ij',G,h[top]),axis=1)
def near(points,segs):
 d=np.full(len(points),1e9)
 for aa,bb in segs:
  a,b=np.asarray(aa[:2]),np.asarray(bb[:2]);v=b-a;t=np.clip((points-a)@v/max(1e-8,np.dot(v,v)),0,1);d=np.minimum(d,np.linalg.norm(points-a-t[:,None]*v,axis=1))
 return d
routes=[(x,y) for r in P['routes'] for x,y in zip(r['p'],r['p'][1:])];water=list(zip(P['oxbowChannel'],P['oxbowChannel'][1:]))
rd=near(xy,routes);cd=near(xy,water);rm=near(mid,routes);cm=near(mid,water)
# Exact source geometry and existing native traversal corridor remain fixed,
# including all vertices physically belonging to the original bridge and new span.
fixed=np.ones(N,bool);fixed[np.unique(top)]=False
fixed|=(xy[:,0]>=1.14)&(xy[:,0]<=6.55)&(xy[:,1]>=-8.3)&(xy[:,1]<=.38)
fixed[np.unique(top[a['oldBridgeStart']:])]=True
# Model foundations already clear; never disturb their feet.
for q in P['stations']:
 d=np.linalg.norm(xy-np.array(q['pos'][:2]),axis=1);fixed|=d<q['r']+.15
for q in P['cityWorld'].values():fixed|=np.linalg.norm(xy-np.array(q['to']),axis=1)<q['r']+.06
# Waterbed remains below deck. Target affected dry route triangles and near
# moderate shoulders. Do not flatten intentional wet or extreme rock cliffs.
dry=(h[top].min(1)>=-.045)&(cm>1.0)
prox=np.minimum(rm,rd[top].min(1))
wanted=val&dry&(prox<1.35)&(np.arange(len(top))<a['oldBridgeStart'])&~fixed[top].all(1)
# Constrain all nearby dry moderate faces sharing vertices, not only failures;
# avoid solving same seam twice. Tiny near-degenerate triangles need same plane.
# Limit constraint solve to confirmed failing seam faces and neighbors;
# unrelated original K curb/stream constraints cannot block this repair.
audit=json.loads(pathlib.Path('/tmp/wren-data-expansion-study/native-audit-after.json').read_text())
bad=audit['missingFirst']+audit['missShouldersFirst'];hits=[]
for q in bad:
 point=np.array([q['x'],q['z']]);d=point-xyz[:,0];uv=np.zeros((len(top),2));uv[val]=np.linalg.solve(matrix[val].transpose(0,2,1),d[val]);inside=val&(uv[:,0]>=-1e-7)&(uv[:,1]>=-1e-7)&(uv.sum(1)<=1+1e-7)
 H=h[top[:,0]]+uv[:,0]*(h[top[:,1]]-h[top[:,0]])+uv[:,1]*(h[top[:,2]]-h[top[:,0]]);H[~inside]=-1e9
 if inside.any():hits.append(int(np.argmax(H)))
mutable=np.unique(top[hits]);nearset=np.isin(top,mutable).any(1);mutable=np.unique(top[nearset]);nearset=np.isin(top,mutable).any(1);region=((mid[:,0]>-12)&(mid[:,0]<-5)&(mid[:,1]>5.5)&(mid[:,1]<12))|((mid[:,0]>7.5)&(mid[:,0]<12.5)&(mid[:,1]>-10)&(mid[:,1]<-4));active=np.unique(np.r_[hits,np.where(wanted&(nearset|region))[0]]);area=np.abs(det)*.5
row=[];col=[];coef=[];rhs=[];dirs=np.column_stack([np.cos(np.arange(12)*math.tau/12),np.sin(np.arange(12)*math.tau/12)]);cap=.61*math.cos(math.pi/12)
for j in active:
 for d in dirs:
  co=d@G[j];row.extend([len(rhs)]*3);col.extend(top[j]);coef.extend(co);rhs.append(cap)
for i,y in enumerate(h):
 if fixed[i]:continue
 for sign in [1.,-1.]:
  row.extend([len(rhs)]*2);col.extend([i,N+i]);coef.extend([sign,-1]);rhs.append(sign*y)
A=coo_matrix((coef,(row,col)),shape=(len(rhs),2*N)).tocsr();obj=np.r_[np.zeros(N),np.ones(N)];bounds=[(y,y) if fixed[i] else (max(-.8,y-.8),min(1.8,y+.8)) for i,y in enumerate(h)]+[(0,None)]*N
print('solve',N,len(active),'fixed',fixed.sum(),flush=True);res=linprog(obj,A_ub=A,b_ub=rhs,bounds=bounds,method='highs',options={'time_limit':45})
if not res.success:raise RuntimeError(res.message)
y=res.x[:N];assert np.max(np.abs(y[fixed]-h[fixed]))<1e-8;V[:,1]=y
a['positions']=base64.b64encode(V.astype(np.float32).tobytes()).decode();a['report']['firmRouteFaces']=len(active);a['report']['firmChangedVertices']=int((np.abs(y-h)>1e-6).sum());a['report']['firmMaxAdjustment']=float(np.max(np.abs(y-h)));p.write_text('export const DATA_OXBOW_MESH='+json.dumps(a,separators=(',',':'))+';\n')
print(a['report'])
