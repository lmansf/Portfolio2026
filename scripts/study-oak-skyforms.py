#!/usr/bin/env python3
"""Original two sky-geological world blockouts for the Crow's Flight Home.
Native single-valued walkable top + welded, closed geological cliff shell.
No renderer, network or external art; exact point/ray support and grade LP.
"""
import json,math,sys
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial import Delaunay
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
D=json.load(open('/tmp/wren-hollow-oak-baseline-mesh.json'))
DOCK=D['docks'];SCEN=D['scenic'];DEST=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/wren-oak-skyforms-offline');DEST.mkdir(exist_ok=True)
def p(x,y=0):return [*x,y]
def R(k,q,w=1.15):return dict(kind=k,width=w,points=q)
def storm():
 perch=[-4.55,5.12,0];c=[2.85,1.85,-.60];arc=[2.8,-2.65,.08];sky=[-1.3,-7.3,1.30];lower=[-4.25,-1.95,.04];ow=[-2.75,.85,0]
 return dict(name="Storm’s Wake",key='storm',outline=[[-7.9,4.8],[-6.8,6.55],[-4.4,7.0],[-1.7,6.8],[.8,6.0],[4.3,5.85],[6.5,5.05],[7.45,3.45],[7.1,1.1],[6.0,-.55],[5.1,-1.65],[3.9,-1.85],[4.7,-2.9],[6.25,-2.65],[8.15,-3.6],[7.7,-5.5],[5.7,-7.1],[2.9,-8.7],[-.5,-9.2],[-3.3,-8.55],[-6.3,-7.1],[-8.25,-5.45],[-8.85,-3.15],[-7.55,-1.9],[-5.0,-1.65],[-5.95,-.15],[-7.35,1.3],[-8.2,3.1]],perch=perch[:2],sky=sky,stations=[
 dict(id='crow-game',model=[4.8,.85],ring=c[:2],level=c[2],pad=1.46,scale=1.5),
 dict(id='owl-park',model=[-4.55,1.65],ring=ow[:2],level=ow[2],pad=1.46,scale=1.42)],
 routes=[
 R('marsh-threshold',[perch,[-2.7,5.18,0],[-.7,4.85,-.12],[1.1,4.05,-.31],[2.40,3.10,-.48],c],1.20),
 R('sewer-street-climb',[c,[3.0,.50,-.40],[3.0,-1.0,-.17],arc,[2.5,-4.2,.37],[1.75,-5.8,.68],[.1,-7.2,1.03],sky],1.20),
 R('flight-home-return',[sky,[-2.85,-6.65,1.06],[-4.0,-6.0,.82],[-5.3,-5.5,.54],[-5.9,-4.0,.31],[-5.65,-2.75,.09],lower,[-3.15,-1.0,.02],ow],1.22),
 R('sanctuary-home',[ow,[-3.0,2.1,0],[-3.45,3.6,0],perch]),
 R('oak-archive',[ow,[-1.8,1.72,0],[0,1.82,0]],1.02),
 R('data-direct',[p(DOCK['data']),[4.15,4.8,.01],[2.35,5.13,-.03],[-.7,4.85,-.12]]),
 R('ai-direct',[p(DOCK['ai']),[5.3,-3.75,0],[4.1,-3.6,.04],arc]),
 R('data-scenic',[p(SCEN['data']),[-5.55,4.55,0],perch]),
 R('ai-scenic',[p(SCEN['ai']),[-3.9,-3.15,.02],lower])
 ],shelves=[([-.7,5.8],2.3,-.14),([.6,-1.4],1.7,.48),([-1.75,-1.35],.85,-.18),([4.7,.85],1.7,-.60),([6.3,-.3],1.1,.31),([0,-7.45],2.35,1.42),([-5.1,-5.6],1.7,.55),([-4.55,1.65],2.0,.0)],depth=7.2)
def updraft():
 perch=[-4.75,4.95,0];c=[2.7,1.0,-.58];arc=[2.8,-2.5,.07];sky=[.10,-8.75,1.72];low=[-2.72,-2.8,.13];ow=[-2.1,1.10,0]
 return dict(name="Updraft Crown",key='updraft',outline=[[-7.8,4.85],[-6.8,6.15],[-4.5,6.6],[-2.4,5.6],[-.8,5.35],[2.3,5.6],[4.6,6.2],[6.6,5.2],[6.25,3.6],[5.45,2.4],[5.8,.6],[6.1,-.9],[5.25,-1.95],[7.55,-2.9],[7.95,-4.55],[6.1,-5.6],[4.15,-6.3],[3.0,-8.55],[1.2,-10.6],[-1.25,-10.1],[-3.0,-8.0],[-4.75,-6.25],[-5.4,-4.15],[-4.3,-2.75],[-5.5,-1.1],[-5.65,1.6],[-6.75,2.6]],perch=perch[:2],sky=sky,stations=[
 dict(id='crow-game',model=[4.2,-.25],ring=c[:2],level=c[2],pad=1.46,scale=1.5),
 dict(id='owl-park',model=[-3.9,2.35],ring=ow[:2],level=ow[2],pad=1.46,scale=1.42)],
 routes=[
 R('marsh-threshold',[perch,[-2.75,4.6,0],[-.6,4.4,-.12],[1.15,3.45,-.30],[2.4,2.3,-.48],c],1.20),
 R('sewer-street-climb',[c,[2.6,-.65,-.34],[2.72,-1.75,-.13],arc,[2.85,-4.0,.35],[2.5,-5.8,.70],[1.65,-7.5,1.05],[.10,-8.75,1.38],[-1.15,-8.8,1.58]],1.22),
 R('flight-home-return',[[-1.15,-8.8,1.58],[-2.25,-7.9,1.37],[-3.15,-6.5,1.09],[-3.4,-5.3,.84],[-3.05,-4.1,.57],[-2.7,-3.0,.32],low,[-2.3,-1.5,.02],ow],1.18),
 R('sanctuary-home',[ow,[-2.2,2.65,0],[-3.0,3.75,0],perch]),
 R('oak-archive',[ow,[-1.7,1.72,0],[0,1.82,0]],1.04),
 R('data-direct',[p(DOCK['data']),[3.7,4.85,.0],[1.75,4.9,-.06],[-.6,4.4,-.12]]),
 R('ai-direct',[p(DOCK['ai']),[5.15,-3.55,0],[4.05,-3.05,.04],arc]),
 R('data-scenic',[p(SCEN['data']),[-5.7,4.6,0],perch]),
 R('ai-scenic',[p(SCEN['ai']),[-3.9,-3.3,.01],low])
 ],shelves=[([-.6,5.4],2.25,-.11),([.5,-1.55],1.65,.58),([-1.85,-1.3],.9,-.20),([4.3,-.1],1.9,-.58),([.3,-9.15],2.35,1.76),([2.25,-6.4],1.5,1.05),([-3.4,-6.2],1.5,1.1),([-3.9,2.35],1.75,0.0)],depth=12.8)
def rootwake():
 # An expanded asymmetric Storm's Wake crown with Updraft's through-cut
 # rock column, a low route beneath an actual exposed root, and a second
 # cross-island circuit. The original dock and project coordinates remain.
 v=storm();v.update(name='Rootwake Reach',key='rootwake',depth=12.8,lockedPlacementSites=[[5.95, 3.05], [-6.2, 2.85], [-6.9, -5.25], [-7.2, -4], [-4.8, -7], [-1.8, 3.5], [6.6, 3.5], [4.25, -5.65], [3.3, -6.4], [1.5, -7.9], [-0.95, -8.62], [0.05, -8.6], [-5.05, -0.15000000000000013], [-5.35, 3.3499999999999996], [0.3, 3.2], [4.2, -1.3], [-0.6, -6.1]])
 old=v['perch'];v['perch']=[-3.65,5.5]
 for route in v['routes']:
  route['points']=[[*v['perch'],p[2]] if p[:2]==old else p for p in route['points']]
  if route['kind']=='sewer-street-climb':route['points'][1]=[2.65,.5,-.4];route['points'][2]=[2.80,-1,-.17]
 v['outline']=[[-9.05,4.8],[-7.85,7.1],[-4.65,7.75],[-1.70,7.7],[1.10,7.0],[4.8,6.75],[7.4,5.7],[8.5,3.7],[8.15,.9],[6.8,-.65],[5.45,-1.75],[4.35,-1.95],[5.05,-2.55],[7.2,-2.35],[9.25,-3.85],[8.75,-6.05],[6.3,-8.05],[3.0,-9.65],[-.55,-10.1],[-4.0,-9.55],[-7.1,-8.05],[-9.35,-6.05],[-10.0,-3.65],[-8.9,-1.85],[-5.7,-1.7],[-6.8,-.05],[-8.55,1.25],[-9.2,3.25]]
 # Maintain the uninterrupted normal main journey and add a physical root
 # cross-cut underpass rather than a decorative dead-end or forced portal.
 cut=R('root-underpass',[[2.8,-2.65,.08],[1.35,-2.85,.03],[0,-3.10,-.06],[-1.55,-3.05,-.05],[-2.90,-2.70,-.01],[-4.25,-1.95,.04]],1.36)
 v['routes'].append(cut)
 # Keep broad dry walkable shoulders and more open shelf/courtyard land.
 for q in v['routes']:
  if q['kind'] in ['marsh-threshold','sewer-street-climb','flight-home-return','sanctuary-home']:q['width']+=.15
 v['shelves'] += [([-.1,-3.1],1.2,-.08),([6.3,-6.4],1.65,.06),([-7.6,-5.15],1.55,.15),([-3.3,6.3],2.0,.02)]
 return v
def polygon_inside(pts,poly):
 pts=np.asarray(pts);x,z=pts.T;out=np.zeros(len(x),bool)
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  if abs(b[1]-a[1])<1e-10:continue
  out^=((a[1]>z)!=(b[1]>z))&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])
 return out
def edge_dist(p,poly):
 a=poly;b=np.roll(poly,-1,axis=0);v=b-a;t=np.clip(((p[:,None]-a)*v).sum(2)/(v*v).sum(1),0,1);return np.linalg.norm(p[:,None]-a-t[:,:,None]*v,axis=2).min(1)
def sample_boundary(poly,spacing=.26):
 return np.concatenate([np.linspace(a,b,max(2,math.ceil(np.linalg.norm(b-a)/spacing)+1))[:-1] for a,b in zip(poly,np.roll(poly,-1,axis=0))])
def pathdist(pts,points):
 seg=np.array([(a,b)for a,b in zip(points,points[1:])]);a=seg[:,0,:2];d=seg[:,1,:2]-a;L=(d*d).sum(1);v=pts[:,None]-a;t=np.clip((v*d).sum(2)/np.maximum(1e-9,L),0,1);dist=np.linalg.norm(v-t[:,:,None]*d,axis=2);i=dist.argmin(1);y=seg[:,0,2]+t*(seg[:,1,2]-seg[:,0,2]);return dist[np.arange(len(pts)),i],y[np.arange(len(pts)),i]
def smooth(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def make_top(var):
 poly=np.asarray(var['outline'],float)
 # Dense exact boundary and regular interior; authored route samples are
 # separately checked against every actual triangle (not an invisible floor).
 boundary=sample_boundary(poly,.27)
 mn=poly.min(0);mx=poly.max(0);grid=np.array([(x,z)for x in np.arange(mn[0],mx[0],.34)for z in np.arange(mn[1],mx[1],.34)])
 grid=grid[polygon_inside(grid,poly)];grid=grid[edge_dist(grid,poly)>.105]
 padPts=[]
 for st in var['stations']:
  x=np.asarray(st['model']);r=st['pad']
  for rr in [r,r+.18]:
   q=x+rr*np.stack([np.cos(np.arange(40)*2*np.pi/40),np.sin(np.arange(40)*2*np.pi/40)],1)
   q=q[polygon_inside(q,poly)&(edge_dist(q,poly)>.02)]
   padPts.append(q)
 p0=np.vstack([boundary,grid,*padPts]);pts=np.unique(np.rint(p0*1e5).astype(np.int64),axis=0)/1e5
 tri=Delaunay(pts).simplices
 triP=pts[tri];cent=triP.mean(1)
 # Exact polygon gate: retain only faces whose centroid and edge midpoints
 # remain on the shape. Detect all gaps/nonmanifold boundaries below.
 def in_domain(x):return polygon_inside(x,poly)|(edge_dist(x,poly)<2e-5)
 accept=in_domain(cent)
 for m in range(3):accept&=in_domain((triP[:,m]+triP[:,(m+1)%3])*.5)
 rawcross=np.cross(triP[:,1]-triP[:,0],triP[:,2]-triP[:,0])
 accept&=np.abs(rawcross)>2e-7
 t=tri[accept];used=np.unique(t);remap={x:i for i,x in enumerate(used)};p=pts[used];t=np.vectorize(remap.get)(t)
 cross=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
 # xz clockwise = upward face in world xyz.
 t[cross>0]=t[cross>0][:,[0,2,1]]
 Ed=Counter(tuple(sorted((int(a),int(b)))) for tr in t for a,b in zip(tr,np.roll(tr,-1)))
 edge=[(a,b) for tr in t for a,b in zip(tr,np.roll(tr,-1)) if Ed[tuple(sorted((int(a),int(b))))]==1]
 nxt={a:b for a,b in edge};loop=[];cur=edge[0][0]
 for i in range(len(edge)):
  loop.append(cur)
  if cur not in nxt:
   print('BOUNDARY DEBUG',var['key'],len(edge),len(nxt),'bad',cur,'first',edge[0], 'deg',Counter(Counter(a for (a,b) in edge).values()),flush=True);raise ValueError('boundary broken')
  cur=nxt[cur]
 if cur!=loop[0] or len(set(loop))!=len(edge):raise ValueError('non-single top boundary')
 area=float(np.abs(cross[accept]).sum()*.5) if len(cross)==len(accept) else float(np.abs(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])).sum()*.5)
 intended=abs(float(np.cross(poly,np.roll(poly,-1,axis=0)).sum()))*.5
 # Under .04u² loss on a ~200–260u² contour is stricter than sampling.
 if abs(area-intended)>.08:raise ValueError(f'projected top area differs: {area} vs {intended}')
 return p,t,np.array(loop),area,intended
def solve(var,limit=.245):
 P,T,loop,area,intended=make_top(var);n=len(P);tri=P[T];A=tri[:,1]-tri[:,0];B=tri[:,2]-tri[:,0];det=A[:,0]*B[:,1]-A[:,1]*B[:,0];GX=np.stack([-(B[:,1]-A[:,1])/det,B[:,1]/det,-A[:,1]/det],1);GZ=np.stack([-(-B[:,0]+A[:,0])/det,-B[:,0]/det,A[:,0]/det],1)
 centers=tri.mean(1);extent=np.linalg.norm(tri-centers[:,None],axis=2).max(1)
 ds=[];hs=[];td=[]
 for r in var['routes']:
  d,h=pathdist(P,r['points']);ds.append(d);hs.append(h+.02);td.append(pathdist(centers,r['points'])[0])
 ds=np.array(ds);hs=np.array(hs);idx=ds.argmin(0);d=ds.min(0);rh=hs[idx,np.arange(n)]
 desire=np.zeros(n)+.02
 for xy,rad,h in var['shelves']:
  w=1-smooth((np.linalg.norm(P-xy,axis=1)-rad*.62)/(rad*.85));desire=desire*(1-w)+(h+.02)*w
 blend=1-smooth((d-.46)/1.0);desire=desire*(1-blend)+rh*blend
 # Snowline/terraces are actual native terrain, not decorative meshes.
 # New exterior cliff edge is fixed to this native heightfield, not old rim.
 fx={}
 def freeze(xy,r,h):
  for k in np.where(np.linalg.norm(P-xy,axis=1)<=r)[0]:
   if k in fx and abs(fx[k]-h)>.04:raise ValueError('pad overlap '+str(P[k]))
   fx[k]=h
 freeze([0,-.2],1.46,.02);freeze(var['perch'],.47,.02)
 for xy in [*DOCK.values(),*SCEN.values()]:freeze(xy,.42,.02)
 for st in var['stations']:freeze(st['model'],st['pad']+.26,st['level']+.02);freeze(st['ring'],.12,st['level']+.02)
 # Keep a genuine lookout terrace at the intended route height if feasible:
 # objective encourages it but does not fabricate support or relax grades.
 nearRoute=np.min(np.array(td),axis=0);ix=np.where(nearRoute<.55+extent*.80)[0]
 outside=np.setdiff1d(np.arange(len(T)),ix) if var['key']=='rootwake' else np.array([],dtype=int)
 weights=1+12*np.exp(-d*d/.18);cost=np.r_[np.zeros(n),weights]
 rr=[];cc=[];vv=[];bb=[];row=0
 def rows(k,co,lim):
  nonlocal row
  t=T[k];l=len(k);rr.extend(np.repeat(np.arange(row,row+l),3));cc.extend(t.ravel());vv.extend(co.ravel());bb.extend(np.full(l,lim));row+=l
 for ang in np.arange(16)*np.pi/8:
  rows(ix,GX[ix]*math.cos(ang)+GZ[ix]*math.sin(ang),limit*math.cos(np.pi/16))
  if len(outside):rows(outside,GX[outside]*math.cos(ang)+GZ[outside]*math.sin(ang),.58*math.cos(np.pi/16))
 for s in [-1,1]:
  rr.extend(np.repeat(np.arange(row,row+n),2));cc.extend(np.stack([np.arange(n),np.arange(n)+n],1).ravel());vv.extend(np.tile([s,-1],n));bb.extend(s*desire);row+=n
 mat=coo_matrix((vv,(rr,cc)),shape=(row,2*n)).tocsr()
 res=linprog(cost,A_ub=mat,b_ub=bb,bounds=[(fx[k],fx[k]) if k in fx else (-1.15,2.05) for k in range(n)]+[(0,None)]*n,method='highs')
 meta=dict(key=var['key'],verts=n,topTris=len(T),boundaryVerts=len(loop),area=area,intendedArea=intended,constrainedFaces=len(ix),fixedVerts=len(fx),feasible=bool(res.success),status=res.message)
 if not res.success:return meta,None
 H=res.x[:n];G=np.hypot((GX*H[T]).sum(1),(GZ*H[T]).sum(1))
 def surface(q):
  q=np.asarray(q);d=q-tri[:,0];x=(d[:,0]*B[:,1]-d[:,1]*B[:,0])/det;y=(A[:,0]*d[:,1]-A[:,1]*d[:,0])/det
  j=np.where((x>-5e-7)&(y>-5e-7)&(x+y<1+5e-7))[0]
  if not len(j):return None
  k=j[0];return float(H[T[k,0]]+x[k]*(H[T[k,1]]-H[T[k,0]])+y[k]*(H[T[k,2]]-H[T[k,0]]))
 ps=[]
 for r in var['routes']:
  ct=mi=0;grade=cross=0;ys=[]
  for a,b in zip(r['points'],r['points'][1:]):
   a,b=np.array(a),np.array(b);vec=b[:2]-a[:2];L=np.linalg.norm(vec);N=math.ceil(L/.045);normal=np.array([-vec[1],vec[0]])/L;last=None
   for q in np.linspace(a[:2],b[:2],N+1):
    y=surface(q)
    if y is None:mi+=1;continue
    if last is not None:grade=max(grade,abs(y-last)/(L/N))
    last=y;ys.append(y)
    for off in [-.58,-.30,0,.30,.58]:
     h=surface(q+off*normal);ct+=1
     if h is None:mi+=1
     elif off:cross=max(cross,abs(h-y)/abs(off))
  ps.append(dict(kind=r['kind'],samples=ct,miss=mi,grade=round(grade,4),cross=round(cross,4),height=[round(min(ys),3),round(max(ys),3)] if ys else None,length=round(sum(math.dist(a[:2],b[:2])for a,b in zip(r['points'],r['points'][1:])),2)))
 footing=[]
 for st in var['stations']:
  mid=surface(st['model']);ys=[surface(np.asarray(st['model'])+st['pad']*np.array([math.cos(a),math.sin(a)]))for a in np.arange(40)*math.pi/20]
  footing.append(dict(id=st['id'],model=mid,ring=surface(st['ring']),missing=sum(y is None for y in ys),spread=max(y for y in ys if y is not None)-min(y for y in ys if y is not None)))
 # Closed geology shell: top rim shares exactly identical vertices with
 # cliff. Several authored taper/offset rings give weighted rock geometry;
 # no independent hovering chunks, seams or flat circular underside.
 verts=np.column_stack([P[:,0],H,P[:,1]]).tolist();faces=T.tolist();N=len(loop)
 edge=P[loop];y=H[loop];theta=np.arctan2(edge[:,1],edge[:,0]);cx=np.column_stack([np.cos(theta),np.sin(theta)])
 if var['key']=='storm':
  strata=[(.985,-.48,[0,0],.055),(.88,-1.65,[.15,-.18],.16),(.66,-3.0,[.55,-.42],.21),(.46,-4.55,[.9,-.60],.18),(.25,-6.05,[.30,-.95],.14),(.11,-6.80,[.10,-1.1],.07)]
 else:
  # A tall tapered, wind-sculpted column with actual compact central mass.
  # The upper lip strongly undercuts; vertical strata swing back toward
  # the grounded rocky root, not multiple randomly hovering objects.
  strata=[(.985,-.60,[0,0],.06),(.76,-2.05,[.35,-.5],.22),(.42,-3.35,[.10,-.85],.17),(.31,-5.85,[-.40,-1.2],.20),(.26,-8.40,[-.70,-1.50],.16),(.16,-10.45,[-.45,-1.70],.12),(.075,-12.15,[-.15,-1.82],.07)]
 prev=loop.tolist();aperture=set()
 if var['key'] in ['updraft','rootwake']:
  # A naturally eroded sky arch through the weighted upper rock column.
  # Select opposite x faces near a matching geographic z, remove contiguous
  # strips in the real shell, then stitch their boundary loops through the
  # mass. No alpha mask, floating rock or sky billboard.
  for sign in [-1,1]:
   mask=np.abs(edge[:,1]+3.0)<.36
   score=np.where(mask,sign*edge[:,0],-1e6);k=int(score.argmax())
   aperture.update((k+i)%N for i in range(-8,8))
 for j,(scale,base,offset,ripple) in enumerate(strata):
  q=edge*scale+offset+cx*(ripple*(np.sin(theta*7.0+.78*j)+.40*np.sin(theta*13.0-j)))[:,None]
  # Native column descends by vertical layer; small correlated strata
  # profile variation conveys geological grain and mass.
  sy=base+(y*.22 if j<2 else y*.06)+ripple*.75*np.cos(theta*5.2+j)
  curr=[]
  for i in range(N):curr.append(len(verts));verts.append([float(q[i,0]),float(sy[i]),float(q[i,1])])
  for i in range(N):
   a=prev[i];b=prev[(i+1)%N];c=curr[i];d0=curr[(i+1)%N]
   if not (var['key'] in ['updraft','rootwake'] and j in [2,3] and i in aperture):faces.extend([[a,c,b],[b,c,d0]])
  prev=curr
 bottom=len(verts);verts.append([float(strata[-1][2][0]),-float(var['depth']),float(strata[-1][2][1])])
 for i in range(N):faces.append([prev[i],bottom,prev[(i+1)%N]])
 tunnelInfo=None
 if var['key'] in ['updraft','rootwake']:
  E0=Counter(tuple(sorted((int(a),int(b)))) for f in faces for a,b in zip(f,np.roll(f,-1)))
  e0=[(int(a),int(b)) for f in faces for a,b in zip(f,np.roll(f,-1)) if E0[tuple(sorted((int(a),int(b))))]==1]
  nxt={a:b for a,b in e0};loops=[]
  while nxt:
   k=next(iter(nxt));st=k;Q=[]
   while k in nxt:
    Q.append(k);k=nxt.pop(k)
   if k!=st:raise ValueError('aperture boundary open')
   loops.append(Q)
  assert len(loops)==2 and len(loops[0])==len(loops[1]),('aperture loops',list(map(len,loops)))
  L=loops[0];R=loops[1][::-1];P0=np.asarray(verts);u=P0[L][:,1:];v0=P0[R][:,1:]
  off=int(np.argmin([((u-np.roll(v0,i,axis=0))**2).sum() for i in range(len(R))]));R=list(np.roll(R,off));v0=P0[R]
  # Intermediate throat is a little narrower in actual yz; no overlap
  # with outer surfaces. It remains one connected closed geological solid.
  midd=(P0[L]+v0)*.5;center=midd[:,1:].mean(0);midd[:,1:]=center+(midd[:,1:]-center)*.78
  M=[]
  for q in midd:M.append(len(verts));verts.append(q.tolist())
  for AA,BB in [(L,M),(M,R)]:
   for i in range(len(AA)):
    a=AA[i];b=AA[(i+1)%len(AA)];c=BB[i];d0=BB[(i+1)%len(AA)];faces.extend([[b,a,c],[b,c,d0]])
  tunnelInfo=dict(boundaryEdges=len(L),throatY=float(np.ptp(midd[:,1])),throatZ=float(np.ptp(midd[:,2])),openingDepthX=float(abs(P0[L,0].mean()-P0[R,0].mean())))
 # Validate true closed surface with shared edges. Profile joins share
 # native vertex IDs; the underside never participates in walkable support.
 vv=np.asarray(verts);ff=np.asarray(faces);edges=Counter(tuple(sorted((int(a),int(b)))) for f in ff for a,b in zip(f,np.roll(f,-1)))
 deg=np.linalg.norm(np.cross(vv[ff[:,1]]-vv[ff[:,0]],vv[ff[:,2]]-vv[ff[:,0]]),axis=1)<1e-9
 vol=float(np.sum(np.einsum('ij,ij->i',vv[ff[:,0]],np.cross(vv[ff[:,1]],vv[ff[:,2]])))/6)
 meta.update(dict(triangles=len(ff),cliffTris=len(ff)-len(T),edges=len(edges),nonManifold=sum(v!=2 for v in edges.values()),degens=int(deg.sum()),closedVolume=vol,euler=len(set(ff.ravel()))-len(edges)+len(ff),tunnel=tunnelInfo,minY=float(H.min()),maxY=float(H.max()),maxDepth=float(-vv[:,1].min()),maxRouteTriangleGrade=float(G[ix].max()),maxAllTopTriangleGrade=float(G.max()),skyHeight=surface(var['sky'][:2]),routeResults=ps,samples=sum(r['samples'] for r in ps),miss=sum(r['miss'] for r in ps),grade=max(r['grade'] for r in ps),crossGrade=max(r['cross'] for r in ps),footing=footing,maxExtent=float(np.linalg.norm(P,axis=1).max())))
 # Shape is only a conservative radial envelope; exact native support
 # determines all walkability of the concave notch and actual cliff.
 return meta,dict(layout=var,topV=[[round(x,6),round(y,6),round(z,6)]for x,y,z in vv[:n]],topI=T.ravel().tolist(),rockV=[[round(x,6),round(y,6),round(z,6)]for x,y,z in vv],rockI=ff[len(T):].ravel().tolist(),boundary=loop.tolist(),report=meta)
if __name__=='__main__':
 for fn in ([rootwake] if '--rootwake' in sys.argv else [storm,updraft]):
  var=fn()
  try:meta,geom=solve(var);print(json.dumps(meta,indent=2),flush=True);(DEST/(var['key']+'-report.json')).write_text(json.dumps(meta,indent=2))
  except Exception as e:print(var['key'],'ERROR',repr(e),flush=True);continue
  if geom:(DEST/(var['key']+'-native.json')).write_text(json.dumps(geom,separators=(',',':')))
