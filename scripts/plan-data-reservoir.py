"""G Reservoir Amphitheatre native study: selective F heightfield cut plus
closed independent bridge solid, joined physically at its stone abutments.
F exact source and original project/flight coordinates untouched."""
from pathlib import Path
import json,base64,copy,math
import numpy as np
from scipy.spatial import Delaunay
from collections import Counter
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
P=json.loads((ROOT/'scripts/data-morphology-plan.json').read_text());D=copy.deepcopy(P['F']);m=json.loads((W/'data-morphology-F-mesh.js').read_text().split('DATA_MORPHOLOGY_MESH_F=',1)[1].rstrip(';\n'))
V=np.frombuffer(base64.b64decode(m['positions']),dtype=np.float32).astype(float).reshape(-1,3).copy();F=np.frombuffer(base64.b64decode(m['faces']),dtype=np.uint16).astype(int).reshape(-1,3);top=F[:m['topCount']];N=top.max()+1;points=V[:N,[0,2]];h=V[:N,1].copy()
def seg(p,a,b):
 a,b=np.asarray(a[:2]),np.asarray(b[:2]);v=b-a;u=np.clip(np.sum((p-a)*v,1)/np.dot(v,v),0,1);return np.linalg.norm(p-a-v*u[:,None],axis=1)
rd=np.minimum.reduce([seg(points,a,b)for r in D['routes']for a,b in zip(r['p'],r['p'][1:])]);fixed=np.zeros(N,bool);fixed[np.unique(top[rd[top].min(1)<.79])]=True
# Protect old pads and island shape. Modest margin leaves a natural rock bank.
def circle(q,r):
 d=np.linalg.norm(points-np.asarray(q[:2]),axis=1);fixed[np.unique(top[d[top].min(1)<r+.11])]=True
for s in D['stations']:circle(s['pos'],s['r']+.05);circle(s['ring'],.42)
for c in D['city'].values():circle(c['to'],math.hypot(*c['half'])+.02)
for q in [D['fraud'],D['perch'],D['parkRing'],*D['docks'].values(),*D['scenicDocks'].values()]:circle(q,.55)
circle(D['park'],1.08)
# A broadened basin inside the existing eastern ledge, with an actual
# asymmetric headwater lobe and west-facing outlet. New bed y=.48-.66;
# no change outside the localized pocket or to protected faces.
x,z=points.T;ell=np.sqrt(((x-4.77)/1.28)**2+((z+3.91)/1.40)**2);t=np.clip((ell-.58)/.42,0,1);a=1-t*t*(3-2*t)
bed=.49+.13*np.clip(-(z+3.91)/1.35,-.7,1)+.045*np.sin((x-4.77)*2.8)
y=h+np.minimum(bed-h,0)*a;y[fixed]=h[fixed];V[:N,1]=y
# Actual native surface from authored triangles, not Delaunay outside outline.
xy=points[top];def_h=None
def height(q):
 p=np.asarray(q);d=p-xy[:,0];M=np.stack([xy[:,1]-xy[:,0],xy[:,2]-xy[:,0]],axis=2);u=np.einsum('ijk,ik->ij',np.linalg.inv(M),d);good=np.where((u[:,0]>=-1e-6)&(u[:,1]>=-1e-6)&(u.sum(1)<=1+1e-6))[0];
 if not len(good):return None
 i=good[0];return float(y[top[i,0]]+u[i,0]*(y[top[i,1]]-y[top[i,0]])+u[i,1]*(y[top[i,2]]-y[top[i,0]]))
# Bridge deck / visible arch-shaped soffit. It is a closed solid, with
# top deck explicitly authoritative and side/bottom faces not walk support.
A=np.array([3.38,-2.75]);B=np.array([6.14,-2.70]);L=np.linalg.norm(B-A);dx=(B-A)/L;n=np.array([-dx[1],dx[0]]);width=1.52;M=32
ya=height(A);yb=height(B);assert ya is not None and yb is not None
bridge=[];bt=[];rest=[];profile=[]
for i in range(M+1):
 t=i/M;p=A+(B-A)*t;Y=min(1.55,ya+.012+t*L*.42);profile.append(Y);arch=math.sin(math.pi*t)**2;bottom=Y-(.40+.34*(1-arch));
 # actual footings buried at both ends; shallow midspan soffit stays above
 # basin water along the visible main aperture.
 for v,hh in [(-1,Y),(1,Y),(-1,bottom),(1,bottom)]:
  a=p+n*v*width*.5;bridge.append([*([a[0],hh,a[1]])])
for i in range(M):
 a=i*4;b=a+4;bt.extend([[a,b,a+1],[a+1,b,b+1]])
 rest.extend([[a+2,a+3,b+2],[a+3,b+3,b+2],[a,a+2,b],[a+2,b+2,b],[a+1,b+1,a+3],[a+3,b+1,b+3]])
rest.extend([[0,1,2],[1,3,2],[4*M,4*M+2,4*M+1],[4*M+1,4*M+2,4*M+3]])
BV=np.array(bridge);BT=np.array(bt)[:,::-1];BR=np.array(rest)[:,::-1];assert (np.cross(BV[BT[:,1]]-BV[BT[:,0]],BV[BT[:,2]]-BV[BT[:,0]])[:,1]>0).all()
K=len(V);V=np.vstack([V,BV]);newtop=np.vstack([top,BT+K]);F=np.vstack([newtop,F[m['topCount']:],BR+K]);inc=Counter(tuple(sorted(e))for f in F for e in zip(f,np.roll(f,-1)));assert all(q==2 for q in inc.values());tr=V[F];normal=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]);assert (normal[:len(newtop),1]>0).all()
# G only. Keep original plan and art options; new native crossing path is
# explicit and connects exact previous road junctions, no teleport.
D['id']='G';D['name']='Chesapeake Reservoir Amphitheatre';D['reservoir']={'center':[4.77,-3.91],'radius':[1.28,1.4],'waterY':.91,'bridge':{'a':A.tolist(),'b':B.tolist(),'width':width,'ya':profile[0],'yb':profile[-1],'profile':profile,'startIndex':len(top),'topTriangles':len(BT)},'outlet':[[4.25,-2.65],[3.98,-2.35],[3.77,-1.87],[3.65,-1.4],[3.55,-.88],[3.6,0.0]]};D['routes'].append({'id':'reservoir-crossing','kind':'support','p':[[2.84,-2.76,1.0],[*A.tolist(),ya+.012],[*B.tolist(),yb+.012],[7.3,-2.6,1.5]]});P['G']=D
enc=lambda a:base64.b64encode(a.tobytes()).decode();data={'positions':enc(V.astype(np.float32)),'faces':enc(F.astype(np.uint16)),'topCount':len(newtop),'reservoirBridgeStart':len(top),'reservoirBridgeFaces':len(BT)}
(W/'data-morphology-G-mesh.js').write_text('// Original native reservoir geometry: scripts/plan-data-reservoir.py\nexport const DATA_MORPHOLOGY_MESH_G='+json.dumps(data,separators=(',',':'))+';\n');(ROOT/'scripts/data-morphology-plan.json').write_text(json.dumps(P,indent=2));(W/'data-morphology-plan.js').write_text('// Original physical blockout: scripts/plan-data-morphology.py, scripts/firm-data-terrain.py, scripts/plan-data-reservoir.py\nexport const DATA_MORPHOLOGY_PLANS='+json.dumps(P,separators=(',',':'))+';\n')
print(json.dumps({'changedVertices':int(np.sum(abs(y-h)>1e-5)),'fixedVertices':int(fixed.sum()),'maxCut':float((h-y).max()),'oldRouteExact':float(abs(y[fixed]-h[fixed]).max()),'bridgeLength':L,'bridgeGrade':max(abs(np.diff(profile)))/(L/M),'bridgeTopTriangles':len(BT),'topFaces':len(newtop),'manifoldEdges':len(inc)},indent=2))
