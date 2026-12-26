import pathlib,json,base64,numpy as np
R=pathlib.Path(__file__).resolve().parents[1];t=R/'assets/world/data-oxbow-mesh.js';M=json.loads(t.read_text().split('DATA_OXBOW_MESH=',1)[1].rstrip(';\n'));v=np.frombuffer(base64.b64decode(M['positions']),np.float32).reshape(-1,3);F=np.frombuffer(base64.b64decode(M['faces']),np.uint16).reshape(-1,3)[:M['oldBridgeStart']];E={}
for q in F:
 for a,b in zip(q,np.roll(q,-1)):
  k=tuple(sorted((int(a),int(b))));E.setdefault(k,[]).append((int(a),int(b)))
nxt={rows[0][0]:rows[0][1] for rows in E.values() if len(rows)==1};loops=[]
while nxt:
 start=next(iter(nxt));q=[start];p=start
 while True:
  j=nxt.pop(p)
  if j==start:break
  q.append(j);p=j
 loops.append(v[q][:,[0,2]])
area=lambda q:abs(np.cross(q,np.roll(q,-1,axis=0)).sum()/2);loops.sort(key=area,reverse=True);O=loops[0]
r=[]
for theta in np.linspace(-np.pi,np.pi,720,endpoint=False):
 d=np.array([np.cos(theta),np.sin(theta)]);A=O;B=np.roll(O,-1,axis=0);w=B-A;den=np.cross(d,w);ok=np.abs(den)>1e-8;t=np.zeros(len(A));u=np.full(len(A),-1.);t[ok]=np.cross(A[ok],w[ok])/den[ok];u[ok]=np.cross(A[ok],d)/den[ok];ok&=(t>0)&(u>=0)&(u<=1);r.append(float(t[ok].max() if ok.any() else 10.4))
P=json.loads(pathlib.Path('/tmp/wren-data-expansion-study/production-plan.json').read_text());P['outline']=O.tolist();P['outlineHoles']=[q.tolist() for q in loops[1:]];P['nativeRadii']=r;P['radius']=float(np.linalg.norm(O,axis=1).max()+.1);P['morphology']={'area':float(area(O)-sum(area(q) for q in loops[1:])),'maxRadius':P['radius'],'bounds':[float(O[:,0].min()),float(O[:,0].max()),float(O[:,1].min()),float(O[:,1].max())]}
(R/'assets/world/data-oxbow-plan.js').write_text('export const DATA_OXBOW_PLAN='+json.dumps(P,separators=(',',':'))+';\n');pathlib.Path('/tmp/wren-data-expansion-study/production-plan.json').write_text(json.dumps(P,indent=2));print(P['morphology'],len(loops))
