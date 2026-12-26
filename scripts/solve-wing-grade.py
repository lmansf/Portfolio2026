"""Conservative native mesh regrade. Actual triangle gradient, not edge-only
slope bounds. Preserve road low layer clearance and soft shoulder height;
never change the route, footprint, arch, or animal territory."""
import json, numpy as np, math, time
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from collections import defaultdict
from pathlib import Path
q=json.load(open('/tmp/wren-wing-grade-input.json'));V=np.asarray(q['V']).reshape(-1,3);T=np.asarray(q['I']).reshape(-1,3);frac=np.asarray(q['frac']);samples=np.asarray(q['samples']);n=len(V);bins=defaultdict(list)
for i,tri in enumerate(T):
 p=V[tri][:,[0,2]];lo=np.floor(p.min(axis=0)).astype(int);hi=np.floor(p.max(axis=0)).astype(int)
 for x in range(lo[0],hi[0]+1):
  for z in range(lo[1],hi[1]+1):bins[x,z].append(i)
def find(x,z):
 for i in bins[int(math.floor(x)),int(math.floor(z))]:
  tri=T[i];a,b,c=V[tri][:,[0,2]];u=b-a;v=c-a;w=np.array([x,z])-a;det=u[0]*v[1]-u[1]*v[0]
  if abs(det)<1e-12:continue
  U=(w[0]*v[1]-w[1]*v[0])/det;W=(u[0]*w[1]-u[1]*w[0])/det
  if min(U,W,1-U-W)>-1e-6:return tri,np.array([1-U-W,U,W])
 raise ValueError((x,z))
rows=[];cols=[];vals=[];rhs=[];soft=[]
def add(ids,vs,b,scale=False):
 if scale:
  k=max(1,max(abs(v)for v in vs));vs=[v/k for v in vs];b/=k
 r=len(rhs);rows.extend([r]*len(ids));cols.extend(ids);vals.extend(vs);rhs.append(b)
for i in range(n):add([i,n+i],[1,-1],V[i,1]);add([i,n+i],[-1,-1],-V[i,1])
for x,z,y,w in samples:
 tri,bary=find(x,z);add(tri.tolist(),bary.tolist(),y-.019)
 if w:soft.append((tri,bary,y))
for j,(tri,w,y)in enumerate(soft):add(tri.tolist()+[2*n+j],(-w).tolist()+[-1],-(y-.065))
limit=.61;directions=12;cap=limit*math.cos(math.pi/directions);ng=0;rim=0
for tri in T:
 # Preserve the designed outer cliff-lip; interior grass (including protected
 # animal land and unbuilt wetland basin areas) must satisfy real gradients.
 if frac[tri].min()>=1.0045:rim+=1;continue # only outermost numerical slivers; actual edge is rock
 a,b,c=V[tri][:,[0,2]];u=b-a;v=c-a;det=u[0]*v[1]-u[1]*v[0]
 if abs(det)<1e-10:continue
 gx=np.array([-v[1]+u[1],v[1],-u[1]])/det;gz=np.array([-u[0]+v[0],-v[0],u[0]])/det
 for k in range(directions):
  th=k*2*math.pi/directions;add(tri.tolist(),(gx*math.cos(th)+gz*math.sin(th)).tolist(),cap,True)
 ng+=1
M=coo_matrix((vals,(rows,cols)),shape=(len(rhs),2*n+len(soft))).tocsr();weight=np.full(n,.45);bounds=[]
for i,(x,y,z) in enumerate(V):
 # Existing red-brown designated bath is the only built water depression.
 wallow=math.hypot((x-36.9)/1.22,(z-20.2)/.85)<.35
 lo=-.04 if frac[i]>1.0015 else -.018
 if wallow:lo=min(lo,y-.01);weight[i]=1.2
 if frac[i]>.965:weight[i]=.9
 bounds.append((lo,3.0))
bounds += [(0,None)]*(n+len(soft));cost=np.r_[np.zeros(n),weight,np.ones(len(soft))*20]
print('solve',len(cost),'vars',len(rhs),'constraints',ng,'graded tris',rim,'rim tris',len(soft),'soft road support',flush=True);start=time.monotonic();res=linprog(cost,A_ub=M,b_ub=np.asarray(rhs),bounds=bounds,method='highs',options={'time_limit':150});print('result',res.success,res.message,'seconds',time.monotonic()-start,flush=True)
if not res.success:raise SystemExit(1)
y=res.x[:n];sl=res.x[2*n:];print('change max, mean',float(abs(y-V[:,1]).max()),float(abs(y-V[:,1]).mean()),'soft gaps',int((sl>.001).sum()),float(sl.max(initial=0)),flush=True);Path('/tmp/wren-wing-grade-output.json').write_text(json.dumps([round(float(v),6)for v in y]))
