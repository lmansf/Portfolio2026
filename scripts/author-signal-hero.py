#!/usr/bin/env python3
"""Purpose-built Signal Exchange: offline authored indexed sculptural mesh.
Explicit bevels/loft/vault shell/ribs, no runtime primitives, one material
batch. Actual terrain supports sampled exactly from original rendered faces.
Local hemisperical near-contact and key occlusion baked to linear RGB.
"""
import math,json,sys,base64,hashlib
from pathlib import Path
import numpy as np
from scipy.spatial import ConvexHull
ROOT=Path(__file__).resolve().parent.parent
D=json.load(open('/tmp/wren-keeper-coast-harbor-study/terrain-geometry.json'))
TV=np.asarray(D['positions']);TF=np.asarray(D['faces'])[np.asarray(D['role'])!=4];TT=TV[TF];X=TT[:,:,0];Z=TT[:,:,2]
def ground(x,z):
 x0,x1,x2=X.T;z0,z1,z2=Z.T;det=(z1-z2)*(x0-x2)+(x2-x1)*(z0-z2)
 with np.errstate(divide='ignore',invalid='ignore'):
  u=((z1-z2)*(x-x2)+(x2-x1)*(z-z2))/det;v=((z2-z0)*(x-x2)+(x0-x2)*(z-z2))/det
 k=np.where((u>=-1e-6)&(v>=-1e-6)&(u+v<=1.000001)&(np.abs(det)>1e-9))[0]
 if not len(k):raise ValueError((x,z))
 i=k[0];return float(u[i]*TT[i,0,1]+v[i]*TT[i,1,1]+(1-u[i]-v[i])*TT[i,2,1])
COL={
 'sand':'#ad906a','sand2':'#927958','cap':'#c5a97b','rock':'#766e60','recess':'#5f564a',
 'roof':'#4c7871','roof2':'#638d81','roof3':'#3d6965','eave':'#31534e','seam':'#819b89',
 'wood':'#67513b','wood2':'#987951','dark':'#4d463c','brass':'#c7a46b','bronze':'#86654a',
 'glow':'#e9ba70','glass':'#6eb9b1','leaf':'#627e48','leaf2':'#879959','leaf3':'#425e3e','soil':'#6d6850',
 'flower':'#d8bc78','lilac':'#c4a2a1'}
def rgb(key):
 s=COL.get(key,key).lstrip('#');v=np.array([int(s[k:k+2],16)/255 for k in (0,2,4)])
 return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def norm(v):return v/max(1e-10,np.linalg.norm(v))
class Mesh:
 def __init__(self,far=False):self.t=[];self.c=[];self.tags=[];self.far=far;self.cols=[]
 def tri(self,a,b,c,mat,tag=''):
  a,b,c=map(lambda q:np.array(q,float),(a,b,c))
  if np.linalg.norm(np.cross(b-a,c-a))<1e-9:return
  self.t.append([a,b,c]);self.c.append(rgb(mat));self.tags.append(tag)
 def quad(self,a,b,c,d,mat,tag=''):
  self.tri(a,b,c,mat,tag);self.tri(a,c,d,mat,tag)
 def oriented(self,a,b,c,d,mat,tag,target):
  if np.dot(np.cross(np.array(b)-a,np.array(c)-a),target)<0:self.quad(d,c,b,a,mat,tag)
  else:self.quad(a,b,c,d,mat,tag)
 def convex(self,pts,mat,tag='',edge=None):
  pts=np.array(pts);h=ConvexHull(pts)
  for f,eq in zip(h.simplices,h.equations):
   a,b,c=pts[f]
   if np.dot(np.cross(b-a,c-a),eq[:3])<0:b,c=c,b
   m=edge if edge and np.max(np.abs(eq[:3]))<.96 else mat
   self.tri(a,b,c,m,tag)
 def chamfer_box(self,center,size,mat,bevel=.04,tag='',edge=None,yaw=0):
  # Convex truncated cube: 24 meaningful hard-surface vertices, with
  # true tiny edge chamfers and capped corners rather than flat box stamps.
  half=np.asarray(size)/2;bevel=min(bevel,min(half)*.65);pts=[]
  R=np.array([[math.cos(yaw),0,math.sin(yaw)],[0,1,0],[-math.sin(yaw),0,math.cos(yaw)]])
  if self.far:bevel=0
  if bevel<1e-5:
   for x in [-1,1]:
    for y in [-1,1]:
     for z in [-1,1]:pts.append(np.asarray(center)+R@(half*np.array([x,y,z])))
  else:
   for x in [-1,1]:
    for y in [-1,1]:
     for z in [-1,1]:
      for dim in range(3):
       v=half-bevel;v[dim]=half[dim];pts.append(np.asarray(center)+R@(v*np.array([x,y,z])))
  self.convex(pts,mat,tag,edge)
 def prism(self,profile,z0,z1,mat,tag='',edge=None):
  pts=[(x,y,z) for z in (z0,z1) for x,y in profile];self.convex(pts,mat,tag,edge)
 def cylinder(self,a,b,ra,rb,mat,n=10,tag=''):
  a,b=np.array(a),np.array(b);v=norm(b-a);q=norm(np.cross(v,[0,0,1])) if abs(v[2])<.97 else norm(np.cross(v,[1,0,0]));u=np.cross(v,q)
  pts=[p+r*(math.cos(i*math.tau/n)*q+math.sin(i*math.tau/n)*u) for p,r in [(a,ra),(b,rb)] for i in range(n)]
  self.convex(pts,mat,tag)
 def column(self,x,z,y,tag):
  # Taper/shoulder/pedestal/cap are integral loft rings, sculpted silhouette.
  rings=[(0,.255),(.11,.255),(.17,.205),(.25,.165),(1.13,.142),(1.25,.165),(1.31,.221),(1.39,.221)]
  pts=[[x+r*math.cos(i*math.tau/8+math.pi/8),y+h,z+r*math.sin(i*math.tau/8+math.pi/8)]for h,r in rings for i in range(8)]
  for j in range(len(rings)-1):
   mat='cap' if j in [0,6] else 'sand2' if j in [1,2,4] else 'sand'
   for i in range(8):
    k=(i+1)%8;self.quad(pts[j*8+k],pts[j*8+i],pts[(j+1)*8+i],pts[(j+1)*8+k],mat,tag)
  for i in range(1,7):self.tri(pts[-8],pts[-8+i+1],pts[-8+i],'cap',tag);self.tri(pts[0],pts[i],pts[i+1],'rock',tag)
  self.cols.append([x,z,.23])
 def arch(self,cx,cy,z0,z1,rx,ry,thick,tag):
  # Elliptical carved arch: contiguous structural backing through wedges
  # with actual thin mortar recess and a tiny bevel at the front lip.
  N=7 if self.far else 11
  for j in range(N):
   a=j*math.pi/N+.007;b=(j+1)*math.pi/N-.007
   def pos(r,t,z):return [cx+r*math.cos(t),cy+(ry/rx)*r*math.sin(t),z]
   core=[pos(r,t,z) for z in [z0,z1] for r in [rx,rx+thick] for t in [a,b]]
   self.convex(core,'cap' if j==N//2 else 'sand',tag)
   if not self.far:
    lip=[pos(r,t,z) for z in [z1,z1+.045] for r in [rx+thick*.16,rx+thick*.82] for t in [a+.012,b-.012]]
    self.convex(lip,'sand2',tag)
 def roof(self,cx,cy,z0,z1,rx,ry,tag):
  # Distinct asymmetric maritime signal loft, not a second barrel archive.
  # Split clerestory between two physically thick copper/slate roof shells.
  # Offset ridge and short upper wing make a recognisable cut silhouette
  # even at phone scale. All eaves/front/rear/soffit faces closed.
  profile=[(-1.45,1.63),(-.43,2.42),(-.15,2.48),(-.15,2.24),(1.45,1.58)]
  Y=cy-1.34
  for j,((x0,y0),(x1,y1)) in enumerate(zip(profile,profile[1:])):
   vertical=abs(x0-x1)<1e-6
   def v(x,y,z,inside=False):return [cx+x-(.055 if vertical and inside else 0),Y+y-(.10 if inside and not vertical else 0),z]
   a,b,c,d=v(x0,y0,z1),v(x1,y1,z1),v(x1,y1,z0),v(x0,y0,z0)
   A,B,C,D=v(x0,y0,z1,True),v(x1,y1,z1,True),v(x1,y1,z0,True),v(x0,y0,z0,True)
   target=[1,0,0] if vertical else [0,1,0];m='glass' if vertical else ('roof2' if j<2 else 'roof')
   self.oriented(a,b,c,d,m,tag,target);self.oriented(A,B,C,D,'eave',tag,[-x for x in target]);self.oriented(A,B,b,a,'seam',tag,[0,0,1]);self.oriented(D,C,c,d,'eave',tag,[0,0,-1])
   if j==0:self.oriented(a,d,D,A,'eave',tag,[-1,0,0])
   if j==len(profile)-2:self.oriented(b,c,C,B,'eave',tag,[1,0,0])
   # Seam rails run fore/aft, subtle linework rather than black brick stamp.
   if not vertical:
    for t in np.linspace(0,1,3 if self.far else 5):
     x=x0+(x1-x0)*t;y=y0+(y1-y0)*t
     self.cylinder(v(x,y+.016,z0-.025),v(x,y+.016,z1+.025),.017,.017,'roof3',6,tag)
   elif not self.far:
    for zz in np.linspace(z0+.13,z1-.13,5):self.chamfer_box([cx+x0+.015,Y+(y0+y1)/2,zz],[.055,.20,.035],'brass',.01,tag)
  # Front and rear structural dark timber trusses, genuine beams and
  # sloped braces under the high roof, keeping telescope face open.
  for zz in (z1-.14,z0+.15):
   truss=[((cx-1.15,Y+1.40,zz),(cx-.43,Y+2.39,zz)),((cx-.43,Y+2.39,zz),(cx+1.15,Y+1.40,zz))];
   if zz<(z0+z1)/2:truss.append(((cx-1.15,Y+1.40,zz),(cx+1.15,Y+1.40,zz)))
   for (a,b) in truss:
    self.cylinder(a,b,.063,.063,'wood',6,'roof-truss')
  for x in (cx-1.09,cx+1.09):self.chamfer_box([x,Y+1.49,(z0+z1)/2],[.19,.19,z1-z0+.06],'wood',.025,'roof-truss','wood2')
 def fitted_foundation(self,cx,cz,y,w,d,tag):
  # Contour-backed physical footing: octagonal chamfer perimeter samples
  # actual top triangles at EVERY vertex, never a slab over sloping land.
  k=.14;hx=w/2;hz=d/2;outline=[(-hx+k,-hz),(hx-k,-hz),(hx,-hz+k),(hx,hz-k),(hx-k,hz),(-hx+k,hz),(-hx,hz-k),(-hx,-hz+k)]
  E=[(cx+x,cz+z) for x,z in outline];top=[(x,y+.026,z)for x,z in E];low=[(x,min(y-.19,ground(x,z)-.065),z) for x,z in E]
  for j in range(8):
   k=(j+1)%8;target=[(E[j][0]+E[k][0])/2-cx,0,(E[j][1]+E[k][1])/2-cz]
   self.oriented(top[j],top[k],low[k],low[j],'rock',tag,target)
  for j in range(1,7):self.tri(top[0],top[j+1],top[j],'sand2',tag);self.tri(low[0],low[j],low[j+1],'rock',tag)
 def leaf(self,x,z,y,h,w,tag,angle):
  # Sculpted narrow blade, three faces of real geometry, varying tangent
  # and curvature. No intersecting textured sheets or expensive transparency.
  d=np.array([math.cos(angle),0,math.sin(angle)]);s=np.array([-d[2],0,d[0]])
  a=np.array([x,y,z]);m=a+d*h*.26+[0,h*.59,0];b=a+d*h*.67+[0,h*.88,0];w0=w*.5
  p1=m+s*w0;p2=m-s*w0;ridge=m+[0,.025,0]
  self.tri(a,p1,ridge,'leaf2',tag);self.tri(a,ridge,p2,'leaf',tag);self.tri(ridge,p1,b,'leaf2',tag);self.tri(p2,ridge,b,'leaf3',tag)
  # back faces, if camera looks from opposite angle
  self.tri(a,ridge,p1,'leaf3',tag);self.tri(a,p2,ridge,'leaf3',tag);self.tri(ridge,b,p1,'leaf',tag);self.tri(p2,b,ridge,'leaf3',tag)
 def tuft(self,x,z,h,n=6):
  y=ground(x,z)+.015
  for i in range(3 if self.far else n):self.leaf(x+math.sin(i*2.4)*.035,z+math.cos(i*2.4)*.035,y,h*(.72+.24*math.sin(i*3.1)**2),h*.24,'plant',i*2.399)
 def bulwark(self,coords,tag):
  # A physical continuous ashlar coping and stone foot: several curved
  # bevel segments sample exact rendered terrain and meet each other.
  for j,(a,b) in enumerate(zip(coords,coords[1:])):
   x=(a[0]+b[0])/2;z=(a[1]+b[1])/2;dx=b[0]-a[0];dz=b[1]-a[1];L=math.hypot(dx,dz);yaw=math.atan2(dx,dz)
   y0,y1=ground(*a),ground(*b);y=(y0+y1)/2
   self.chamfer_box([x,y+.105,z],[.26,.32+abs(y1-y0),L+.055],'sand2',.025,tag,'rock',yaw)
   self.chamfer_box([x,y+.277,z],[.34,.092,L+.09],'cap',.026,tag,'sand',yaw)
   self.cols.append([x,z,.14])
 def scene(self):
  # Main signal court: all anchor points are actual ground coordinates.
  cx=.12;cz=-4.53;y=ground(cx,cz)-.01
  x0,x1=-1.19,1.43;z0,z1=-5.80,-3.23
  self.fitted_foundation(cx,cz,y,2.72,2.69,'foundation')
  self.chamfer_box([cx,y+.042,cz],[2.74,.095,2.71],'cap',.027,'foundation','sand2')
  # Front arched gate and side arcade are intentionally open. Deep
  # recycled stone walls are only at the rear, never in the relay sightline.
  for x in (cx-1.09,cx+1.09):
   for z in (z1+.03,z0+.17):self.column(x,z,y,'stone-pier')
  # Explicit arch spanning front and rear support at 1.37 tall. Real roof
  # visible from arrival; no crossing any flight approach or ordinary route.
  self.arch(cx,y+1.32,z1-.14,z1+.11,1.02,.37,.15,'front-arch')
  self.arch(cx,y+1.32,z0+.04,z0+.27,1.02,.37,.15,'rear-arch')
  self.roof(cx,y+1.34,z0-.12,z1+.13,1.36,1.08,'vault')
  # Low parapet on west rear, leaving east working aisle open.
  for x in (cx-1.26,cx+1.26):
   self.chamfer_box([x,y+.18,cz-.26],[.17,.35,1.26],'sand2',.025,'low-parapet','rock')
   self.chamfer_box([x,y+.39,cz-.26],[.24,.10,1.34],'cap',.021,'low-parapet','sand')
  # Dark recessed rear stone wall bays with bespoke tripartite warm window.
  # No actual wall across a playable route. Two thick jambs leave opening.
  for xx in (cx-.85,cx+.85):
   self.chamfer_box([xx,y+.67,z0+.19],[.55,1.24,.23],'sand',.04,'rear-wall','sand2')
  self.chamfer_box([cx,y+.26,z0+.19],[1.25,.47,.23],'sand2',.035,'rear-wall','sand')
  self.arch(cx,y+1.05,z0+.12,z0+.31,.56,.50,.15,'rear-window')
  self.chamfer_box([cx,y+.87,z0+.13],[1.05,.75,.05],'dark',.012,'window-recess')
  for xw in [cx-.31,cx,cx+.31]:
   self.chamfer_box([xw,y+.87,z0+.18],[.25,.59,.035],'glass',.014,'glass')
   self.chamfer_box([xw,y+.56,z0+.20],[.26,.10,.042],'glow',.010,'glass')
  self.chamfer_box([cx,y+.48,z0+.25],[1.21,.09,.23],'cap',.025,'sill')
  # Actual workbench and a copper receiving instrument gimbal, not a
  # static caption. It is visible in the open bay from the receiving path.
  self.chamfer_box([cx+.19,y+.26,cz+.18],[1.34,.46,.69],'wood',.045,'workbench','wood2')
  self.chamfer_box([cx+.19,y+.53,cz+.18],[1.44,.11,.77],'cap',.035,'workbench','sand')
  self.cylinder([cx+.20,y+.58,cz+.18],[cx+.20,y+.72,cz+.18],.22,.17,'bronze',10,'instrument')
  self.cylinder([cx+.20,y+.72,cz+.18],[cx+.20,y+1.04,cz+.18],.055,.045,'brass',8,'instrument')
  # Horizontal brass telescope tilted toward summit; visible lens teal.
  a=np.array([cx-.37,y+1.02,cz+.34]);b=np.array([cx+.24,y+1.27,cz+.01]);v=norm(b-a)
  self.cylinder(a,b,.11,.17,'roof3',10,'instrument')
  self.cylinder(b,b+v*.08,.19,.19,'brass',10,'instrument')
  self.cylinder(b+v*.079,b+v*.095,.150,.150,'glass',10,'instrument')
  # Physical clamps/spools and modest amber guide lamp.
  for i in range(2 if self.far else 3):
   x=cx-.40+i*.16;self.cylinder([x,y+.595,cz+.39],[x,y+.69,cz+.39],.055,.065,'brass',7,'workbench')
  self.cylinder([cx-.48,y+.59,cz-.03],[cx-.48,y+.84,cz-.03],.035,.03,'wood',7,'workbench')
  self.chamfer_box([cx-.48,y+.87,cz-.03],[.15,.16,.14],'glow',.022,'workbench','brass')
  # Grounded courtyard shoulders at the physical front, no path crossing.
  self.bulwark([[-1.44,-3.1],[-1.39,-4.35],[-1.48,-5.72]],'court-edge')
  self.bulwark([[1.45,-5.64],[1.51,-4.89]],'court-edge')
  for x,z,h in [(-1.6,-3.55,.29),(-1.62,-3.93,.32),(-1.57,-4.55,.30),(-1.44,-5.80,.36),(1.62,-5.39,.28),(1.64,-5.72,.32)]:self.tuft(x,z,h)
  # Two real low plant-bearing shoulder walls at landing. These frame
  # normal camera with intentional green, no duplicate toy architecture.
  self.bulwark([[-1.29,4.66],[-1.37,5.18],[-1.56,5.67],[-1.76,6.05]],'landing-edge')
  self.bulwark([[2.28,4.39],[2.65,4.49],[2.99,4.57]],'landing-edge')
  for x,z,h in [(-1.64,4.87,.44),(-1.78,5.18,.53),(-1.87,5.50,.45),(-2.03,5.73,.52),(-1.98,6.00,.38),(2.32,4.62,.30),(2.60,4.68,.36),(2.87,4.78,.32)]:
   self.tuft(x,z,h,8)
  # Windbreak seat at existing raised terrace, same mineral language.
  by=ground(-2.40,5.66)
  for x in [-2.75,-2.05]:self.chamfer_box([x,by+.19,5.66],[.20,.42,.33],'sand2',.037,'bench','rock')
  self.chamfer_box([-2.40,by+.45,5.66],[.97,.10,.37],'wood2',.025,'bench','wood')
  self.cols.append([-2.40,5.66,.28])
 def bake(self):
  tri=np.array(self.t);base=np.array(self.c);normal=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);normal/=np.linalg.norm(normal,axis=1)[:,None]
  v=tri.reshape(-1,3);n=np.repeat(normal,3,axis=0);base=np.repeat(base,3,axis=0);N=len(v)
  # Actual triangle intersection: broad-phase bounds limit nearby contact;
  # evaluate 8 deterministic cosine-weighted hemispheric rays plus key.
  c=tri[:,0];e1=tri[:,1]-c;e2=tri[:,2]-c;cent=tri.mean(1);radius=np.linalg.norm(tri-cent[:,None,:],axis=2).max(1)
  result=np.ones(N);L=norm(np.array([-.49,.81,.43]));AO=np.zeros(N);KEY=np.zeros(N)
  for i,(p,d) in enumerate(zip(v,n)):
   q=norm(np.cross(d,np.array([0,0,1]))) if abs(d[2])<.95 else norm(np.cross(d,np.array([0,1,0])));r=np.cross(d,q)
   if self.far:result[i]=.82+.16*max(0,np.dot(d,L));continue
   ids=np.where(np.linalg.norm(cent-p,axis=1)<1.25+radius)[0]
   origins=p+d*.016;hit=0
   for j in range(9):
    if j==8:ray=L;maxdist=3.
    else:
     a=2*math.pi*j/8+.41;rr=.40 if j%2==0 else .80;ray=norm(d*math.sqrt(1-rr*rr)+q*rr*math.cos(a)+r*rr*math.sin(a));maxdist=.85
    h=np.cross(np.repeat(ray[None,:],len(ids),0),e2[ids]);det=(e1[ids]*h).sum(1);valid=np.abs(det)>1e-8;inv=np.divide(1,det,out=np.zeros_like(det),where=valid);s=origins-c[ids];u=(s*h).sum(1)*inv;q0=np.cross(s,e1[ids]);w=(ray*q0).sum(1)*inv;ts=(e2[ids]*q0).sum(1)*inv
    blocked=bool(np.any(valid&(u>=-1e-6)&(w>=-1e-6)&(u+w<=1.000001)&(ts>.015)&(ts<maxdist)))
    if j<8:hit+=blocked
    else:KEY[i]=blocked
   AO[i]=hit/8
   result[i]=(.72+.26*max(0,np.dot(d,L))*(1-.72*KEY[i]))*(1-.20*AO[i])
  # Warm/cool color separation intentional, gently brighten exposed edge.
  out=base*result[:,None];out*=np.array([1.045,1.,.955])[None,:]
  enc=lambda a:base64.b64encode(a.tobytes()).decode()
  qv=np.rint(v*1000).astype(np.int16);qn=np.rint(np.clip(n,-1,1)*127).astype(np.int8);qc=np.rint(np.clip(out,0,1)*255).astype(np.uint8)
  tags=np.repeat(np.array(self.tags),3);area=np.repeat(np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2,3);roof=(tags=='vault')&(n[:,1]>.35)&(area>.12);woods=np.array([rgb('wood'),rgb('wood2')]);wood=(np.linalg.norm(base[:,None,:]-woods[None,:,:],axis=2).min(1)<.001)&np.isin(tags,['roof-truss','workbench','bench'])
  u=np.full(N,.5);w=np.full(N,.5)
  u[roof]=.065+.33*np.clip((v[roof,0]+1.45)/3.0,0,1);w[roof]=.08+.84*np.clip((v[roof,2]+5.97)/2.95,0,1)
  u[wood]=.60+.33*np.clip((v[wood,0]+2.9)/4.4,0,1);w[wood]=.08+.84*np.clip((v[wood,1]+.03)/3.25,0,1)
  uv=np.rint(65535*np.column_stack([(768+8+112*u)/1024,1-(640+8+112*(1-w))/1024])).astype(np.uint16)
  merged=np.column_stack([qv.astype(np.int32),qn.astype(np.int32),qc.astype(np.int32),uv.astype(np.int32)]);unique,idx=np.unique(merged,axis=0,return_inverse=True);assert len(unique)<65535
  return {'positions':enc(unique[:,:3].astype(np.int16)),'normals':enc(unique[:,3:6].astype(np.int8)),'colors':enc(unique[:,6:9].astype(np.uint8)),'index':enc(idx.astype(np.uint16)),'uv':enc(unique[:,9:11].astype(np.uint16)),'quantized':True,'shadeResolution':255,'positionScale':.001,'uniqueVertices':len(unique),'colliders':self.cols,'triangles':len(tri),'vertices':N,'bounds':[v.min(0).tolist(),v.max(0).tolist()],'aoMean':float(AO.mean()),'keyOccluded':int(KEY.sum()),'tags':{t:self.tags.count(t) for t in set(self.tags)}}
out={}
for far in [False,True]:
 m=Mesh(far);m.scene();name='far' if far else 'near';out[name]=m.bake();print(name,{k:v for k,v in out[name].items() if k not in ['positions','normals','colors','index','uv','colliders']})
(ROOT/'assets/world/signal-hero-mesh-data.js').write_text('// Original authored hero geometry, offline baked: scripts/author-signal-hero.py\nexport const SIGNAL_HERO_MESH='+json.dumps(out,separators=(',',':'))+';\n')
report={n:{k:v for k,v in m.items() if k not in ['positions','normals','colors','index','uv']} for n,m in out.items()}
Path('/tmp/wren-keeper-hero-mesh-model-report.json').write_text(json.dumps(report,indent=2))
