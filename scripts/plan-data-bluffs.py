"""Native relief study on G: all authoritative surface and bridge vertices
are exactly preserved. Replace only the lower skirt with varied, real
erosion ledges, then bake local geometric contact into vertex brightness.
No new supporting surface, no outward extension or change to G's source."""
from pathlib import Path
import json,base64,math
import numpy as np
from collections import Counter
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
m=json.loads((W/'data-morphology-G-mesh.js').read_text().split('DATA_MORPHOLOGY_MESH_G=',1)[1].rstrip(';\n'))
V=np.frombuffer(base64.b64decode(m['positions']),dtype=np.float32).astype(float).reshape(-1,3);F=np.frombuffer(base64.b64decode(m['faces']),dtype=np.uint16).astype(int).reshape(-1,3)
T=F[:m['reservoirBridgeStart']];N=T.max()+1;n=(len(V)-132-N)//3;assert n==527
oldSide=F[m['topCount']:m['topCount']+6*n];loop=np.array([oldSide[2*i,1]for i in range(n)]);assert np.all(oldSide[:2*n:2,2]==np.arange(N,N+n));P=V[loop];x,y,z=P.T
# Broad geological zones, not equal repeating courses. Smooth, limited
# variation across the real outline. All new rings lie deeper and inward.
wave=.5+.5*np.sin(.43*x+.35*z+.4*np.sin(.24*x-.63*z));local=.5+.5*np.sin(.78*x-.48*z+.35);rel=.35+.65*wave;ridge=.75+.25*np.sin(.31*x+.56*z)
gully=np.maximum.reduce([np.exp(-((x-7.15)**2+(z+3.4)**2)/3.6),np.exp(-((x+6.6)**2+(z-1.8)**2)/4.2),np.exp(-((x-1.85)**2+(z-6.3)**2)/3.1)])
scales=[.982-.006*local,.947-.010*wave-.014*gully,.925-.052*rel-.055*gully,.817-.012*local-.048*gully,.795-.055*ridge-.037*gully,np.full_like(x,.46)]
for k in range(1,len(scales)):scales[k]=np.minimum(scales[k],scales[k-1]-.014)
Y0=np.minimum(y-.22,-.16+.12*wave);Y1=np.minimum(Y0-.12,-.65+.12*np.sin(.64*x+.22*z));Y2=Y1-(.14+.12*local);Y3=np.minimum(Y2-.37,-1.85+.25*np.sin(.6*x+.3*z));Y4=Y3-(.20+.22*wave);Y5=V[N+2*n:N+3*n,1]
ys=[Y0,Y1,Y2,Y3,Y4,Y5];S=np.stack(scales,1);H=np.stack(ys,1);assert np.all(np.diff(S,axis=1)<0) and np.all(np.diff(H,axis=1)<0)
# Exact old outline loop, 6 lower closed rings. Actual ledge geometry has
# broad variation and no protrusions beyond original top. Cap unchanged.
rings=[np.column_stack([x*sc,hh,z*sc])for sc,hh in zip(scales,ys)];B=np.vstack([V[:N],*rings,V[-132:]]);bridgeOffset=N+6*n;oldBridgeOffset=len(V)-132
bridgeTop=F[m['reservoirBridgeStart']:m['topCount']]-oldBridgeOffset+bridgeOffset
faces=[*T.tolist(),*bridgeTop.tolist()];topCount=len(faces)
for k in range(len(rings)):
 upper=loop if k==0 else np.arange(N+(k-1)*n,N+k*n);lower=np.arange(N+k*n,N+(k+1)*n)
 for j in range(n):
  t=(j+1)%n;faces.extend([[upper[t],upper[j],lower[j]],[upper[t],lower[j],lower[t]]])
oldCap=F[m['topCount']+6*n:-196];cap=oldCap-(N+2*n)+(N+5*n);faces.extend(cap.tolist());bridgeSide=F[-196:]-oldBridgeOffset+bridgeOffset;faces.extend(bridgeSide.tolist());faces=np.array(faces)
inc=Counter(tuple(sorted(e))for f in faces for e in zip(f,np.roll(f,-1)));tri=B[faces];norm=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);assert all(k==2 for k in inc.values()) and np.linalg.norm(norm,axis=1).min()>1e-9 and (norm[:topCount,1]>0).all();assert np.array_equal(B[:N],V[:N]) and np.array_equal(B[-132:],V[-132:])
# Ring polygon self-intersection check; exact shared ordering retained.
def simple(Q):
 A=Q[:,[0,2]];B=np.roll(A,-1,axis=0);v=B-A
 a=A[:,None,:];b=B[:,None,:];c=A[None,:,:];d=B[None,:,:];u=v[:,None,:];w=v[None,:,:]
 cross=lambda p,q:p[...,0]*q[...,1]-p[...,1]*q[...,0]
 p=cross(u,c-a);q=cross(u,d-a);r=cross(w,a-c);s=cross(w,b-c);m=(p*q< -1e-11)&(r*s< -1e-11);return not m.any()
assert all(simple(r)for r in rings)
# Contact bake from actual ring displacement and orientation: below ledge
# lips darker, exposed shelves brighter; broad varied weathering remains.
shade=np.ones(len(B));forbidden=0
for k in range(6):
 j=np.arange(N+k*n,N+(k+1)*n);prev=P if k==0 else rings[k-1];cur=rings[k];next_=rings[k+1]if k<5 else cur
 hdrop=np.maximum(.07,prev[:,1]-cur[:,1]);recess=np.linalg.norm(prev[:,[0,2]]-cur[:,[0,2]],axis=1)/hdrop
 exposed=np.linalg.norm(cur[:,[0,2]]-next_[:,[0,2]],axis=1)/np.maximum(.07,cur[:,1]-next_[:,1])if k<5 else np.zeros(n)
 contact=(.86+.09*np.minimum(exposed,.8)-.11*np.minimum(recess,1.1))*(.97+.07*local);shade[j]=np.clip(contact,.64,1.02)
# Encoded scalar allows original material shader/draw; native support stays
# fully unchanged despite richer visible lower relief.
enc=lambda a:base64.b64encode(a.tobytes()).decode();D={'positions':enc(B.astype(np.float32)),'faces':enc(faces.astype(np.uint16)),'topCount':topCount,'reservoirBridgeStart':m['reservoirBridgeStart'],'reservoirBridgeFaces':m['reservoirBridgeFaces'],'bluffShade':enc(shade.astype(np.float32))}
(W/'data-morphology-J-mesh.js').write_text('// Original native bluff relief: scripts/plan-data-bluffs.py\nexport const DATA_MORPHOLOGY_MESH_J='+json.dumps(D,separators=(',',':'))+';\n')
report={'topNativeVertices':int(N),'bridgeVertices':132,'topExact':True,'rings':6,'sideAddedTriangles':int(len(faces)-len(F)),'topCount':topCount,'nativeBoundsOriginal':float(np.hypot(V[:,0],V[:,2]).max()),'nativeBoundsNew':float(np.hypot(B[:,0],B[:,2]).max()),'shadeRange':[float(shade.min()),float(shade.max())],'manifoldEdges':len(inc),'ringSimple':True}
print(json.dumps(report,indent=2));Path('/tmp/wren-data-J-bluff-report.json').write_text(json.dumps(report))
