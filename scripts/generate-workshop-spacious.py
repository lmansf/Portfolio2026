"""Offline actual terrain generator: no scene, no browser. Retains N arch
topology byte-for-byte up to rigid coordinate transform, and reuses terrain
support triangles for the new connected world. Data generated from plan."""
import numpy as np, json, math, base64
from pathlib import Path
from collections import Counter
from scipy.spatial import Delaunay, cKDTree
from scipy.interpolate import LinearNDInterpolator
import sys
ROOT=Path(__file__).resolve().parents[1];P=ROOT/'assets/world'
specs=json.load(open(ROOT/'scripts/workshop-spacious-plan.json'))['schemes']
# Export exact accepted native N arch in the same working tree; no browser.
import subprocess, os
env=dict(os.environ,WS_STUDY='N');env.pop('WORKSHOP_SPACE',None)
source=subprocess.check_output(['node','--input-type=module','-e',"import {makeWorkshopSwitchbackGeometry} from './assets/world/workshop-switchback.js';const m=makeWorkshopSwitchbackGeometry();console.log(JSON.stringify({p:Array.from(m.native.rawPos),top:Array.from(m.geometry.index.array),rock:Array.from(m.native.rawRockIndices),side:Array.from(m.sideGeometry.index.array)}))"],cwd=ROOT,env=env,text=True)
src=json.loads(source);V=np.array(src['p']).reshape(-1,3);I=np.array(src['top']).reshape(-1,3);K=np.array(src['rock']).reshape(-1,3)
cent=V[I].mean(1);mask=((cent[:,0]>-5)&(cent[:,0]<2.2)&(cent[:,2]>-10.4)&(cent[:,2]<-5.8))|((cent[:,0]>-2.8)&(cent[:,0]<2.8)&(cent[:,2]>-6.5)&(cent[:,2]<-4.2));patch=I[mask]
def edgecount(f):return Counter(tuple(sorted((int(a),int(b)))) for r in f for a,b in zip(r,np.roll(r,-1)))
def loops(f):
 c=edgecount(f);e=[(int(a),int(b)) for r in f for a,b in zip(r,np.roll(r,-1)) if c[tuple(sorted((a,b)))]==1];n=dict(e);assert len(n)==len(e)
 out=[]
 while n:
  a=next(iter(n));r=[a];b=n.pop(a)
  while b!=a:r.append(b);b=n.pop(b)
  out.append(r)
 return out
# Union top+rock has a single closed external patch edge, arch internal edges welded.
rim=loops(np.vstack([patch,K]));assert len(rim)==1;rim=rim[0];print('source patch faces/rock/rim',len(patch),len(K),len(rim))
def smooth(p,closed=True):
 out=[];n=len(p)
 for i in range(n if closed else n-1):
  a=p[(i-1)%n] if closed or i else p[i];b=p[i];c=p[(i+1)%n];d=p[(i+2)%n] if closed or i+2<n else c
  for j in range(16):
   t=j/16;out.append(tuple(.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t) for k in range(2)))
 return np.array(out if closed else out+[p[-1]])
def inside(p,xy):
 xy=np.array(xy);x=xy[:,0];y=xy[:,1];inside=np.zeros(len(x),bool)
 for a,b in zip(p,np.roll(p,-1,axis=0)):inside^=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1]+1e-30)+a[0])
 return inside
def nearest(seg,xy):
 xy=np.array(xy);best=np.full(len(xy),1e9);idx=np.zeros(len(xy),int);ts=np.zeros(len(xy))
 for i,(a,b) in enumerate(seg):
  v=b-a;t=np.clip(np.sum((xy-a)*v,axis=1)/max(1e-9,v@v),0,1);d=np.linalg.norm(xy-a-t[:,None]*v,axis=1);q=d<best;best[q]=d[q];idx[q]=i;ts[q]=t[q]
 return best,idx,ts
def segs(p,closed=False):return list(zip(p,np.roll(p,-1,axis=0))) if closed else list(zip(p[:-1],p[1:]))
def sstep(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def b64(a,dtype):return base64.b64encode(np.array(a,dtype=dtype).tobytes()).decode()
def run(s):
 form=s['id'];poly=smooth(s['outline']);outer=np.vstack([poly,poly[:1]]);# no duplicate endpoint
 # actual prior asset-local anchors; place primary touch anchors, preserve all rigid offsets.
 old={'roku':(-3.62,-2),'repair':(-2.15,.23),'atlas':(3.8,2.25),'key':(3.8,-2.7),'survey':(-.68,-12.3)}
 names=['roku','repair','atlas','key','survey'];courts={n:{'point':q[2],'r':q[3],'h':q[4]+.02,'delta':[q[2][0]-old[n][0],q[4]+.02-{'roku':.02,'repair':.02,'atlas':.02,'key':.69,'survey':2.82}[n],q[2][1]-old[n][1]]} for n,q in zip(names,s['courts'])}
 # Preserve the arch's exact N region as a true rotated and translated mesh.
 theta=math.radians(-72 if form=='A' else 75);rot=np.array([[math.cos(theta),-math.sin(theta)],[math.sin(theta),math.cos(theta)]])
 old0=np.array([-1.42,-7.94]);new0=np.array(s['arch'] if form=='A' else [-10,-3.7]);A=V.copy();A[:,[0,2]]=(V[:,[0,2]]-old0)@rot.T+new0
 # Prior native arch passage floor ~2.27; preserved at working ridge height.
 yoff=-.34 if form=='A' else -1.00;A[:,1]+=yoff
 pr=A[rim][:,[0,2]]
 # Existing lower path segment through actual arch; exact native source heights
 # are preserved, transformed route remains aligned to the physical opening.
 oldroute=np.array([[1.42,-3.82],[.12,-4.92],[-.96,-6.17],[-1.42,-7.6],[-1.38,-9],[-.87,-10.12],[-.36,-10.69]])
 aroute=(oldroute-old0)@rot.T+new0
 main=np.array(s['route'],float);
 if form=='B':main=np.array([[-17,17],[-20,7],[-21,-1],[-18,-9],[-16,-1.1],[-10,-3.7],[-5.0,-4.7],[-3.5,-8.7],[-3,-17],[7,-18],[15,-13],[20,-3],[18,10],[14,17]],float)
 n=min(range(1,len(main)-1),key=lambda j:np.linalg.norm(main[j]-new0));# nearest plan anchor replaced by exact approach
 if np.linalg.norm(main[n-1]-aroute[0])>np.linalg.norm(main[n-1]-aroute[-1]):aroute=aroute[::-1]
 main=np.vstack([main[:n],aroute,main[n+1:]])
 branches=[np.array(b,float) for b in s['branches']]
 # Remove provisional secondary shortcut into exact arch patch; install a supported approach to actual calibration nook separately.
 branches=[b for b in branches if nearest(segs(b),new0[None])[0][0]>4.9]
 # legal outward scenic About anchor shifted as requested by shared global packing.
 docks=np.array(s['docks'],float);docks[3]=[18,-1] if form=='A' else [22,-2]
 branches.append(np.array([docks[3],([16,5] if form=='A' else [20,-3])],float))
 # B direct dock and A direct dock deliberately remain draft until global sweep.
 paths=[main,*branches];allsegs=[p for path in paths for p in segs(path)]
 # Actual survey route retained exactly relative to Owl OS marker.
 oldsurvey=np.array([[-.68,-12.3],[.06,-13.16],[1.38,-13.18],[1.42,-12.05],[1.45,-10.95]])
 survey=oldsurvey+np.array(courts['survey']['delta'])[[0,2]]
 paths.append(survey);allsegs+=segs(survey)
 atlasapproach=np.array([2.95,2.77])+np.array(courts['atlas']['delta'])[[0,2]]
 paths.append(np.vstack([courts['atlas']['point'],atlasapproach]));allsegs+=segs(paths[-1])
 cal=(np.array([-2.18,-9.48])-old0)@rot.T+new0
 # native calibration has exact plane in retained patch, path only ends at a stand-off point.
 # Sample boundary and body at different densities; detailed routes/courts and retained patch
 # stay exact, distant open territory uses fewer triangles.
 lo=np.floor(poly.min(0));hi=np.ceil(poly.max(0))
 grid=np.array([(x,z) for x in np.arange(lo[0],hi[0]+.01,.82) for z in np.arange(lo[1],hi[1]+.01,.82)])
 fine=np.array([(x,z) for x in np.arange(lo[0],hi[0]+.01,.34) for z in np.arange(lo[1],hi[1]+.01,.34)])
 d,_,_=nearest(allsegs,fine);keep=d<1.52
 for c in courts.values():keep|=np.linalg.norm(fine-c['point'],axis=1)<c['r']+.65
 fine=fine[keep];d,_,_=nearest(allsegs,grid);keep=d>1.40
 for c in courts.values():keep&=np.linalg.norm(grid-c['point'],axis=1)>c['r']+.53
 grid=grid[keep];xy=np.vstack([grid,fine]);xy=xy[inside(poly,xy)&~inside(pr,xy)]
 do,_,_=nearest(segs(poly,True),xy);dp,_,_=nearest(segs(pr,True),xy);xy=xy[(do>.10)&(dp>.10)]
 # preserve actual outer outline and every exact patch rim point in Delaunay.
 xy=np.vstack([poly,pr,xy]);nouter=len(poly);nrim=len(pr);tri=Delaunay(xy).simplices
 # Constrain polygon seams by deterministic legal diagonal flips before filtering.
 desired=[(j,(j+1)%nouter) for j in range(nouter)]+[(nouter+j,nouter+(j+1)%nrim) for j in range(nrim)]
 def key(a,b):return (min(int(a),int(b)),max(int(a),int(b)))
 locked=set();initial=set(edgecount(tri))
 def cross(a,b,c,d):
  def o(x,y,z):return np.cross(y-x,z-x)
  return o(a,b,c)*o(a,b,d)<-1e-12 and o(c,d,a)*o(c,d,b)<-1e-12
 for a,b in desired:
  need=key(a,b)
  if need in initial:locked.add(need);continue
  for att in range(250):
   em={}
   for k,f in enumerate(tri):
    for c,d in zip(f,np.roll(f,-1)):em.setdefault(key(c,d),[]).append(k)
   if need in em:locked.add(need);initial=set(em);break
   done=False
   for (c,d),js in em.items():
    if len(js)!=2 or (c,d) in locked or c in need or d in need:continue
    if not cross(xy[a],xy[b],xy[c],xy[d]):continue
    j,k=js;u=next(int(x) for x in tri[j] if x not in (c,d));v=next(int(x) for x in tri[k] if x not in (c,d))
    if not cross(xy[c],xy[d],xy[u],xy[v]) or key(u,v) in em:continue
    tri[j]=[u,v,c];tri[k]=[v,u,d];done=True;break
   if not done:raise RuntimeError('constraint flip stalled '+str(need))
  else:raise RuntimeError('constraint flip exceeded')
 ctr=xy[tri].mean(1);ok=inside(poly,ctr)&~inside(pr,ctr);tri=tri[ok];E=edgecount(tri)
 missingouter=[j for j in range(nouter) if E[tuple(sorted((j,(j+1)%nouter)))]!=1]
 missingpatch=[j for j in range(nrim) if E[tuple(sorted((nouter+j,nouter+(j+1)%nrim)))]!=1]
 if missingouter or missingpatch:print('seam fail',form,len(missingouter),len(missingpatch));raise RuntimeError('nonconforming boundary')
 # Assign gentle terrain, preserving generous horizontal court plateaus.
 # Use a northward elevation field with a broad 3u top and 0u base.
 zz=xy[:,1];xx=xy[:,0];h=.02+2.9*sstep((-zz-1)/20)
 if form=='B':h=np.maximum(h,.02+2.94*sstep((-zz-4)/7.5)*np.exp(-((xx+3)/12)**4))
 # court flat radius plus broad 3.4u feather; exact entire real asset footprint.
 for name,c in courts.items():
  d=np.linalg.norm(xy-c['point'],axis=1);w=1-sstep((d-c['r'])/4.4);h=h*(1-w)+c['h']*w
 # align new terrain to exact patch's varied boundary with distance weighted correction.
 d,i,t=nearest(segs(pr,True),xy);ry=A[rim,1];target=ry[i]*(1-t)+ry[(i+1)%nrim]*t;blend=1-sstep(d/5.5);h=h*(1-blend)+target*blend
 # Graded lane constraints use the same native triangles, not a fake road.
 # Interpolate the legacy route elevations through the rigid arch and use
 # a common terrain field elsewhere so intersections agree.
 ys=[]
 old_y=np.array([.99,1.26,1.56,1.89,2.17,2.48,2.66])+yoff+.02
 if np.linalg.norm((oldroute[0]-old0)@rot.T+new0-aroute[0])>.1:old_y=old_y[::-1]
 def field(q):
  v=.02+2.9*sstep((-q[1]-1)/20)
  if form=='B':v=max(v,.02+2.94*sstep((-q[1]-4)/7.5)*math.exp(-((q[0]+3)/12)**4))
  for c in courts.values():
   k=1-sstep((np.linalg.norm(q-c['point'])-c['r'])/4.4);v=v*(1-k)+c['h']*k
  return float(v)
 for line in paths:
  a=[]
  for q in line:
   k=np.argmin(np.linalg.norm(aroute-q,axis=1));a.append(float(old_y[k]) if np.linalg.norm(aroute[k]-q)<1e-4 else (2.45 if form=='B' and np.linalg.norm(q-[-3.5,-8.7])<.01 else field(q)))
  ys.append(a)
 lane_h=[];lane_segs=[]
 for line,yy in zip(paths,ys):
  for (a,b),u,v in zip(segs(line),yy,yy[1:]):lane_segs.append((a,b));lane_h.append((u,v))
 ld,li,lt=nearest(lane_segs,xy);ly=np.array(lane_h);goal=ly[li,0]*(1-lt)+ly[li,1]*lt
 w=(1-sstep((ld-1.18)/1.25))*sstep(d/.6);h=h*(1-w)+goal*w

 # rigid court planes take priority only where not intersecting source arch zone.
 for name,c in courts.items():
  near=(np.linalg.norm(xy-c['point'],axis=1)<=c['r'])&(d>0.2);h[near]=c['h']
 # Ensure every boundary vertex of exact source arch is byte-equal.
 h[nouter:nouter+nrim]=ry
 # Preserve court planes and exact arch seam while solving the real vertex
 # graph. Bounded shoulder relief outside these fixed native foundations.
 hard=np.zeros(len(h),bool);hard[nouter:nouter+nrim]=True
 for c in courts.values():
  a=(np.linalg.norm(xy-c['point'],axis=1)<=c['r']+.24)&(d>.03)
  hard|=a;h[a]=c['h']
 if form=='B':
  # Deliberate broad native saddle from arch exit to upper work court.
  xx,zz=xy[:,0],xy[:,1];cx=-5+1.5*np.clip((-zz-4.7)/4,0,1)
  width=abs(xx-cx);ramp=.02+1.90+1.10*sstep((-zz-4.5)/4.6)
  region=(zz<-4.6)&(zz>-13.0)&(width<1.48)&(d>.35);hard|=region;h[region]=ramp[region]

 E=np.array(list(edgecount(tri)),int);A0,B0=E[:,0],E[:,1];L=np.linalg.norm(xy[A0]-xy[B0],axis=1)
 deg=np.bincount(np.r_[A0,B0],minlength=len(h))
 # Mild Laplace relax first, hard anchors exact; then enforce bounded edge
 # grade along all connected public routes. Exterior terrain still retains
 # relief, source rock patch untouched.
 relax=(ld<3.0)|(d<4.0)
 for k in range(240):
  sv=np.bincount(A0,weights=h[B0],minlength=len(h))+np.bincount(B0,weights=h[A0],minlength=len(h))
  a=relax&~hard;h[a]=.68*h[a]+.32*sv[a]/np.maximum(1,deg[a])
  rate=np.where((ld[A0]<1.9)&(ld[B0]<1.9),.23,.46);ex=np.maximum(0,abs(h[A0]-h[B0])-L*rate)*np.sign(h[A0]-h[B0])
  ex[hard[A0]&hard[B0]]=0;ac=ex*np.where(hard[B0],1,.5);bc=ex*np.where(hard[A0],1,.5);ac[hard[A0]]=0;bc[hard[B0]]=0
  rate=np.bincount(A0,weights=-ac,minlength=len(h))+np.bincount(B0,weights=bc,minlength=len(h))
  h[~hard]+=1.2*rate[~hard]/np.maximum(1,deg[~hard])

 pos=np.column_stack([xy[:,0],h,xy[:,1]]);srcmap={r:nouter+j for j,r in enumerate(rim)}
 for i in sorted(set(patch.ravel())|set(K.ravel())):
  if i not in srcmap:srcmap[i]=len(pos);pos=np.vstack([pos,A[i]])
 patch2=np.array([[srcmap[int(i)] for i in f] for f in patch]);rock2=np.array([[srcmap[int(i)] for i in f] for f in K])
 # Match canonical top winding (normal +Y means xz clockwise).
 def orient(T):
  a,b,c=pos[T[:,0]],pos[T[:,1]],pos[T[:,2]];det=(b[:,0]-a[:,0])*(c[:,2]-a[:,2])-(b[:,2]-a[:,2])*(c[:,0]-a[:,0]);T=T.copy();T[det>0]=T[det>0][:,[0,2,1]];return T
 tri=orient(tri);patch2=orient(patch2);top=np.vstack([tri,patch2])
 # native side skirt with same rim, irregular taper and closed bottom. Keep underside nonwalkable.
 outerbase=len(pos);bottom=pos[:nouter].copy();bottom[:,[0,2]]*=.77;bottom[:,1]=-4.0-.65*np.sin(np.arange(nouter)*.19);pos=np.vstack([pos,bottom,[[0,-7,0]]]);last=len(pos)-1
 side=[];rimtop=loops(np.vstack([top,rock2]));assert len(rimtop)==1 and set(rimtop[0])==set(range(nouter));r=rimtop[0]
 for a,b in zip(r,r[1:]+r[:1]):side.extend([(b,a,outerbase+a),(b,outerbase+a,outerbase+b),(outerbase+b,outerbase+a,last)])
 side=np.array(side)
 incidence=edgecount(np.vstack([top,rock2,side]));assert set(incidence.values())=={2},'unclosed topology'
 orientation=Counter()
 for face in np.vstack([top,rock2,side]):
  for a,b in zip(face,np.roll(face,-1)):orientation[tuple(sorted((int(a),int(b))))]+=1 if a<b else -1
 assert set(orientation.values())=={0},'face winding'
 assert len(pos)<65535
 # native slope audit, actual triangle support classification. Explicit rock mask for steep faces.
 a,b,c=pos[top[:,0]],pos[top[:,1]],pos[top[:,2]];u=b-a;v=c-a;normal=np.cross(u,v);grade=np.linalg.norm(normal[:,[0,2]],axis=1)/np.maximum(1e-10,abs(normal[:,1]));area=abs(normal[:,1])*.5
 # triangle raster support using actual vertex geometry and exact barycentric interpolation,
 # with coarse cKDTree centroids to eliminate expensive global search
 xy2=pos[:,[0,2]];tc=xy2[top].mean(1);tree=cKDTree(tc)
 def support(query):
  q=np.array(query);dist,ii=tree.query(q,k=min(24,len(top)));tr=top[ii];v0=xy2[tr[:,:,0]];aa=xy2[tr[:,:,1]]-v0;bb=xy2[tr[:,:,2]]-v0;rr=q[:,None,:]-v0;det=aa[:,:,0]*bb[:,:,1]-aa[:,:,1]*bb[:,:,0];det=np.where(abs(det)<1e-12,1e-12,det);t=(rr[:,:,0]*bb[:,:,1]-rr[:,:,1]*bb[:,:,0])/det;u=(aa[:,:,0]*rr[:,:,1]-aa[:,:,1]*rr[:,:,0])/det
  hit=(t>=-1e-6)&(u>=-1e-6)&(u+t<=1+1e-6);pick=np.argmax(hit,1);row=np.arange(len(q));k=ii[row,pick];y=pos[tr[row,pick,0],1]*(1-t[row,pick]-u[row,pick])+pos[tr[row,pick,1],1]*t[row,pick]+pos[tr[row,pick,2],1]*u[row,pick];valid=hit.any(1);return y,valid,grade[k]
 # route sampling actual width ±.72 and .08u stride.
 route_rows=[]
 for j,path in enumerate(paths):
  sm=[]
  for a,b in segs(path):
   m=np.linalg.norm(b-a)
   if m<1e-6:continue
   t=np.linspace(0,1,math.ceil(m/.08)+1);q=a[None]+(b-a)[None]*t[:,None];n=np.array([-(b-a)[1],(b-a)[0]])/m
   sm.extend(np.vstack([q+n*t for t in [-.70,-.35,0,.35,.70]]))
  y,valid,g=support(sm);route_rows.append({'path':j,'samples':len(sm),'missing':int(sum(~valid)),'steep':int(sum(g>.65)),'maxGrade':float(g.max()),'badFirst':[list(map(float,v)) for v in np.array(sm)[g>.65][:8]]})
 court_rows=[]
 for name,c in courts.items():
  cp=np.array(c['point']);q=np.array([(x,z) for x in np.arange(-c['r']+.15,c['r'],.18) for z in np.arange(-c['r']+.15,c['r'],.18) if x*x+z*z<(c['r']-.3)**2])+cp
  y,valid,g=support(q);court_rows.append({'court':name,'samples':len(q),'missing':int(sum(~valid)),'steep':int(sum(g>.65)),'maxPlaneDelta':float(abs(y-c['h']).max())})
 out={'form':form,'perch':s['arrival'],'courts':courts,'paths':[a.tolist() for a in paths],'docks':{'ai':docks[0].tolist(),'about':docks[1].tolist()},'scenic':{'ai':docks[2].tolist(),'about':docks[3].tolist()},'arch':{'old':old0.tolist(),'new':new0.tolist(),'angle':theta,'dy':yoff,'calibration':cal.tolist(),'sourceRockFaces':len(K)},'outline':poly.tolist(),'radius':float(np.linalg.norm(poly,axis=1).max()),'positions':b64(pos,'<f4'),'topIndices':b64(top,'<u2'),'sideIndices':b64(side,'<u2'),'rockIndices':b64(rock2,'<u2'),'report':{'topProjectedArea':float(sum(area)),'gradeSupportedArea':float(sum(area[grade<=.65])),'topTriangles':len(top),'sideTriangles':len(side),'archTriangles':len(rock2),'vertices':len(pos),'watertightEdges':len(incidence),'unsupportedGreen':0,'colorSteepRockArea':float(sum(area[grade>.65])),'route':route_rows,'courts':court_rows}}
 (P/f'workshop-space-{form}-data.js').write_text('// Actual offline native terrain geometry. Original accepted N arch rigidly transplanted.\nexport const SPACE_DATA='+json.dumps(out,separators=(',',':'))+';\n')
 print(form,json.dumps(out['report']))
if __name__=='__main__':
 for s in specs:
  if len(sys.argv)>1 and s['id']!=sys.argv[1]:continue
  run(s)
