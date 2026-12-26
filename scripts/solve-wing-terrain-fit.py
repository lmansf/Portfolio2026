import json,numpy as np,math
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from collections import defaultdict
from pathlib import Path
q=json.load(open('/tmp/wren-wing-terrain-fit-input.json'));V=np.array(q['V']).reshape(-1,3);T=np.array(q['I']).reshape(-1,3);s=np.array(q['samples']);n=len(V);m=len(s);bins=defaultdict(list)
for i,tri in enumerate(T):
 p=V[tri][:,[0,2]];lo=np.floor(p.min(axis=0)).astype(int);hi=np.floor(p.max(axis=0)).astype(int)
 for x in range(lo[0],hi[0]+1):
  for z in range(lo[1],hi[1]+1):bins[x,z].append(i)
def find(x,z):
 p=np.array([x,z]);
 for i in bins[int(math.floor(x)),int(math.floor(z))]:
  tri=T[i];a,b,c=V[tri][:,[0,2]];u=b-a;v=c-a;w=p-a;det=u[0]*v[1]-u[1]*v[0]
  if abs(det)<1e-12:continue
  U=(w[0]*v[1]-w[1]*v[0])/det;W=(u[0]*w[1]-u[1]*w[0])/det
  if min(U,W,1-U-W)>-1e-6:return tri,np.array([1-U-W,U,W])
 raise ValueError((x,z))
rows=[];cols=[];vals=[];rhs=[];lowerEligible=[]
def add(ids,vs,b):
 r=len(rhs);rows.extend([r]*len(ids));cols.extend(ids);vals.extend(vs);rhs.append(b)
for i in range(n):
 add([i,n+i],[1,-1],V[i,1]);add([i,n+i],[-1,-1],-V[i,1])
for x,z,y,free in s:
 tri,w=find(x,z);add(tri.tolist(),w.tolist(),y-.023)
 if not free:lowerEligible.append((tri,w,y))
for j,(tri,w,y)in enumerate(lowerEligible):add(tri.tolist()+[2*n+j],(-w).tolist()+[-1],-(y-.095))
# Soft shoulder fidelity is allowed to yield to hard no-protrusion. Wide
# structural abutments/retaining ledges fill any remaining low gaps in art.
# Slope limits keep ordinary ground traversable. Near steep deliberate arch
# relief, road support remains independent and retaining structure is required.
edges=set()
for a,b,c in T:
 for i,j in [(a,b),(b,c),(c,a)]:edges.add(tuple(sorted([i,j])))
for i,j in edges:
 dist=np.linalg.norm(V[i,[0,2]]-V[j,[0,2]]);limit=.58*dist
 add([i,j],[1,-1],limit);add([i,j],[-1,1],limit)
M=coo_matrix((vals,(rows,cols)),shape=(len(rhs),2*n+len(lowerEligible))).tocsr();cost=np.r_[np.zeros(n),np.ones(n)*.10,np.ones(len(lowerEligible))*3];bounds=[(-.2,3.0)]*n+[(0,None)]*(n+len(lowerEligible));res=linprog(cost,A_ub=M,b_ub=np.array(rhs),bounds=bounds,method='highs');print('fit',res.success,res.message,'variables',len(cost),'constraints',len(rhs));
if res.success:
 y=res.x[:n];sl=res.x[2*n:];print('changes',np.max(abs(y-V[:,1])),'soft gaps',int((sl>.001).sum()),float(sl.max(initial=0)),float(sl.mean()));Path('/tmp/wren-wing-terrain-fit-output.json').write_text(json.dumps([round(float(v),6)for v in y]))
else:raise SystemExit(1)
