import json,copy,math,pathlib,numpy as np
root=pathlib.Path(__file__).resolve().parents[1]
old=json.loads((root/'scripts/data-morphology-plan.json').read_text())['G']
D=json.load(open('/tmp/wren-data-expansion-study/B-plan.json'))
P=copy.deepcopy(old)
# World-facing actual route anchors retain the K approach exactly.
roads=copy.deepcopy(D['roads'][:-4])
for r in roads:
 for i,v in enumerate(r):
  if v[:2]==[4.55,-5.7]:r[i]=[6.45,-5.7,1.5]
# Avoid the old source building on new approaches by reusing real original approach bend.
roads[5][-2]=[5.9,-7.9,1.5]
# Correct chosen scenic dock facing using QA's updated global relative bearings.
dock={'oak':[-21.25,-20.35,1.25],'about':[20.93,3.64,.62],'scenic-oak':[-24.57,18.20,.1],'scenic-about':[-14,24.1,.10]}
for q in dock.values():
 pp=np.array([p for r in roads for p in r]);near=pp[np.argmin(np.linalg.norm(pp[:,:2]-q[:2],axis=1))].tolist()
 roads.append([near,q])
def dist(p,a,b):
 p=np.asarray(p[:2]);a=np.asarray(a[:2]);b=np.asarray(b[:2]);v=b-a;t=np.clip(np.dot(p-a,v)/max(.00001,np.dot(v,v)),0,1);return np.linalg.norm(p-a-t*v)
segments=[(a,b) for r in roads for a,b in zip(r,r[1:])]
def pathdist(q):return min(dist(q,a,b) for a,b in segments)
# Models occupy actual individual forecourts: road center is the ring, not building.
new=[]
for s in old['stations']:
 id=s['id']
 if id=='attendance':new.append(copy.deepcopy(s));continue
 q=D['courts'][id];x,z,h=q[:3];radius=s['r'];best=None
 for rr in [2.25,2.65,3.05,3.45]:
  for theta in np.linspace(0,math.tau,64,endpoint=False):
   loc=[x+rr*math.cos(theta),z+rr*math.sin(theta),h]
   clearance=pathdist(loc)-radius
   score=clearance-.17*rr
   if best is None or score>best[0]:best=(score,loc,clearance)
 if best[2]<.85:raise Exception('Cannot create station frontage '+id+str(best))
 new.append({**s,'pos':best[1],'ring':[x,z,h]})
# Keep city group as one rigid, rotated root, not disassemble it or alter model size.
# Select yaw and translation so old Fraud ring lands on new story route.
cx,cz,cy=D['courts']['fraud'][:3];oldring=old['fraud'];best=None
for yaw in np.linspace(0,math.tau,96,endpoint=False):
 c,s=math.cos(yaw),math.sin(yaw)
 def rotate(p):return [c*p[0]+s*p[1],-s*p[0]+c*p[1]]
 dx,dz=np.array([cx,cz])-rotate(oldring)
 T=lambda p:[dx+rotate(p)[0],dz+rotate(p)[1]]
 clear=min(pathdist(T(v['to']))-v['r'] for v in old['city'].values())
 if best is None or clear>best[0]:best=(clear,yaw,float(dx),float(dz))
if best[0]<.34:raise Exception('City route clearance too small '+str(best))
c,s=math.cos(best[1]),math.sin(best[1]);tx,tz=best[2:];T=lambda p:[tx+c*p[0]+s*p[1],tz-s*p[0]+c*p[1]]
P['nativeExpansion']='oxbow';P['cityTransform']={'x':tx,'z':tz,'yaw':best[1]}
P['cityWorld']={id:{**v,'to':T(v['to'])} for id,v in old['city'].items()}
P['fraud']=[cx,cz,cy];P['cityLevel']=cy;P['stations']=new
P['perch']=D['arrival'];P['docks']={id:dock[id] for id in ('oak','about')};P['scenicDocks']={id:dock['scenic-'+id] for id in ('oak','about')}
P['routes']=[{'id':f'oxbow-{i}','p':r,'kind':'dock' if i>=len(roads)-4 else 'main' if i in (1,2,3,4,5,6,7,8,9) else 'support'} for i,r in enumerate(roads)]
P['main']=roads[1]
P['courts']=[{'id':k,'h':q[2],'poly':[[q[0]+q[3]*.72*math.cos(a),q[1]+q[4]*.72*math.sin(a)] for a in np.linspace(0,math.tau,32,endpoint=False)],'kind':'court'} for k,q in D['courts'].items()]
P['shelves']=[{'id':f'reserve-{i}','h':q[2],'poly':[[q[0]+q[3]*.72*math.cos(a),q[1]+q[4]*.72*math.sin(a)] for a in np.linspace(0,math.tau,24,endpoint=False)],'kind':'green'} for i,q in enumerate(D['reserves'])]
# retain actual old source + outlet contract. New river starts beyond exact core
# and is joined at existing outlet during native production mesh generation.
P['oxbowChannel']=[[4.25,-2.65,.91],[3.55,0,.46],[3,5,.24],[1.8,10,.06],[1,13.5,-.08],[-.8,18.1,-.22],[-5.833333333,15.875,-.35],[-10.8,13.65,-.46],[-18,14,-.55],[-24,14,-.64],[-31,17,-.79]];P['designCourts']=D['courts'];P['designReserves']=D['reserves']
P['radius']=43
(root/'assets/world/data-oxbow-plan.js').write_text('export const DATA_OXBOW_PLAN='+json.dumps(P,separators=(',',':'))+';\n')
pathlib.Path('/tmp/wren-data-expansion-study/production-plan.json').write_text(json.dumps(P,indent=2))
print('city',best);print('stations',[(q['id'],q['pos'],q['ring'],round(pathdist(q['pos'])-q['r'],2))for q in new]);print('routes',len(roads))
