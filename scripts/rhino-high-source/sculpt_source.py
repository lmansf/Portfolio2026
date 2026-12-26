"""Original adult white-rhino analytic high source. CPU/offline. No game asset yet."""
from __future__ import annotations
import json,math,time
from pathlib import Path
import numpy as np
from scipy import ndimage
import os
P=Path(os.environ.get('WREN_RHINO_STUDY','/tmp/wren-rhino-high-study'));P.mkdir(parents=True,exist_ok=True)
def smoothmin(a,b,h):
 k=np.clip(.5+.5*(b-a)/h,0,1);return b+(a-b)*k-h*k*(1-k)
def primitive(X,c,r,p=2.,angle=0.):
 v=X-np.array(c);co,si=np.cos(angle),np.sin(angle);u=np.stack((v[...,0],co*v[...,1]+si*v[...,2],-si*v[...,1]+co*v[...,2]),-1);rr=np.array(r);a=np.abs(u/rr);qn=np.maximum(1e-8,np.sum(a**p,axis=-1)**(1/p));gn=np.sqrt(np.sum((a**(p-1)/rr)**2,axis=-1))/np.maximum(qn**(p-1),1e-8);return np.maximum(-min(r),(qn-1)/np.maximum(gn,1e-6))
def segment(X,a,b,side,depth,extra=.035,p=2.0):
 a,b=np.asarray(a),np.asarray(b);v=b-a;theta=np.arctan2(v[2],v[1]);return primitive(X,(a+b)*.5,(side,np.linalg.norm(v)*.5+extra,depth),p,theta)
def hash_lattice(x,y,z,seed):
 # Independent hashed lattice, not a repeating wave or crosshatch. Each cell
 # has its own value; quintic interpolation is continuously differentiable.
 n=np.sin(x*127.1+y*311.7+z*74.7+seed*19.19)*43758.5453123
 return n-np.floor(n)
def value_noise(X,seed=0):
 i=np.floor(X);f=X-i;u=f*f*f*(f*(f*6-15)+10);x,y,z=np.moveaxis(i,-1,0);a,b,c=np.moveaxis(u,-1,0);out=np.zeros_like(a)
 for dx in (0,1):
  for dy in (0,1):
   for dz in (0,1):out+=hash_lattice(x+dx,y+dy,z+dz,seed)*(a if dx else 1-a)*(b if dy else 1-b)*(c if dz else 1-c)
 return out
def hide_relief(X,calf=False):
 # Domain-warped, multiscale hide relief: random oblong tiny skin islands,
 # soft shallow sulci, not a diagonal checker pattern. Juvenile relief is
 # deliberately smoother. Existing large anatomical folds are independent.
 warp=np.stack([value_noise(X*8.3,k)-.5 for k in (11,37,83)],-1)
 q=X*np.array([29.,37.,31.])+warp*2.1;n=value_noise(q,17);wide=value_noise(X*13.7+warp*.64,71);fine=value_noise(X*53.2+warp*2.8,93)
 sulcus=np.exp(-((n-.50)/.075)**2)*(.37+.63*wide);ampl=.52 if calf else 1.
 # True hide micro relief is orders smaller than the neck sculpt; a gentle
 # irregular bump field remains readable without woven cloth at phone size.
 return ampl*(.00072*(wide-.5)+.00065*sulcus+.00038*(fine-.5))

def source(X,detail=False,calf=False):
 X=np.asarray(X);x,y,z=np.moveaxis(X,-1,0);d=np.full(x.shape,2.,dtype=np.float64)
 def add(c,r,p=2.,h=.035,a=0):
  nonlocal d;d=smoothmin(d,primitive(X,c,r,p,a),h)
 def seg(a,b,side,depth,h=.045,extra=.055,p=2.):
  nonlocal d;d=smoothmin(d,segment(X,a,b,side,depth,extra,p),h)
 if not calf:
  # Distinct anatomy masses, not radial cross-sections: barrel, rump, shoulder,
  # chest and nuchal crest. Wide but low stomach; narrower waist into pelvis.
  add((0,.660,-.145),(.402,.367,.635),2.21,.07)
  add((0,.644,-.565),(.347,.322,.318),2.2,.065)
  add((0,.730,.259),(.365,.397,.367),2.16,.065)
  add((0,.532,.346),(.317,.260,.281),2.1,.05)
  add((0,.886,.312),(.247,.247,.247),2.1,.043)
  # Short neck slopes downward, deep throat/cheeks separated from long forehead.
  seg((0,.718,.425),(0,.544,.745),.251,.231,.055,.070,2.08)
  add((0,.496,.766),(.214,.234,.228),2.2,.043)
  add((0,.550,.839),(.214,.178,.237),2.17,.042,-.38)
  for sign in (-1,1):add((sign*.092,.460,.884),(.131,.161,.216),2.25,.035,-.24)
  # Square grazing muzzle, wide flat upper lip, shallow folded lower jaw.
  add((0,.392,1.122),(.236,.119,.152),3.05,.038)
  add((0,.335,1.131),(.211,.075,.131),2.7,.018)
  add((0,.490,1.087),(.115,.060,.076),2.3,.016)
  add((0,.555,.892),(.095,.044,.073),2.1,.012)
  # Skin and thick muscle around rear thighs and front elbows.
  hips=.25;H=.49;zH=(-.49,.39);calfK=False
 else:
  # Independent juvenile body: less nuchal height, shallower shoulder, shorter
  # muzzle, broad forehead and cheeks, longer-looking narrower lower limbs.
  add((0,.632,-.115),(.346,.304,.556),2.13,.060)
  add((0,.625,-.455),(.302,.274,.303),2.12,.056)
  add((0,.660,.233),(.321,.314,.323),2.13,.056)
  add((0,.515,.337),(.272,.221,.231),2.0,.045)
  seg((0,.636,.414),(0,.551,.709),.240,.209,.045,.065,2.1)
  add((0,.528,.733),(.224,.196,.214),2.15,.040)
  add((0,.562,.762),(.224,.176,.209),2.15,.032,-.25)
  for sign in (-1,1):add((sign*.088,.484,.854),(.128,.144,.181),2.21,.028,-.16)
  add((0,.427,1.023),(.225,.116,.136),3.0,.035)
  add((0,.369,1.048),(.206,.075,.109),2.7,.016)
  add((0,.538,1.020),(.071,.028,.052),2.2,.012)
  hips=.238;H=.46;zH=(-.44,.38);calfK=True
 for sign in (-1,1):
  for k,zz in enumerate(zH):
   xx=hips*sign;hinge=.085 if k==0 else -.065;knee=H-.23
   # Separate gluteal/thigh vs fore scapula, tapered distal cannon and actual
   # broad weight-bearing foot. The protected low cage sole stays from V4.
   if k==0:
    add((xx*.79,H+.055,zz-.025),(.166 if not calf else .145,.221,.202),2.22,.048)
    seg((xx,H+.020,zz-.018),(xx,knee,zz+hinge),.139 if not calf else .120,.141,.042,.045,2.14)
   else:
    add((xx*.81,H+.075,zz-.032),(.155 if not calf else .139,.237,.186),2.18,.042)
    seg((xx,H+.012,zz),(xx,knee,zz+hinge),.130 if not calf else .113,.132,.040,.046,2.15)
   seg((xx,knee,zz+hinge),(xx,.065,zz+.034),.095 if not calf else .083,.105,.030,.025,2.12)
   add((xx,.052,zz+.042),(.114,.043,.132),2.65,.026)
   # rounded joint folds, non-separate foot and three natural toe reliefs
   for i in (-1,0,1):add((xx+i*.062,.039,zz+.141),(.042,.028,.043),2.4,.009)
 # shallow recessed anatomy. Difference outside existing eye/socket region.
 eyes=[(.213,.552,.84),(.226,.558,.73)]
 ex,ey,ez=eyes[1 if calf else 0]
 for sign in (-1,1):
  bowl=primitive(X,(sign*(ex+.021),ey,ez),(.030,.038,.055),2.05);d=-smoothmin(-d,bowl,.012)
  # mouth corner and nostril shadow crease, not generic dark ball.
  nz=1.063 if calf else 1.19;ny=.421 if calf else .385
  bowl=primitive(X,(sign*.248,ny,nz),(.022,.028,.046),2.2);d=-smoothmin(-d,bowl,.006)
 # Sculpt shallow folded geometry with directional guides. Only the lateral
 # flanks and jaw carry the adult's strong wrinkles; juvenile remains smoother.
 side=np.clip((np.abs(x)-.09)/.15,0,1);shoulder=np.exp(-((y-.67)/.30)**6)*np.exp(-((z-.48)/.30)**6);face=np.exp(-((y-.46)/.19)**6)*np.exp(-((z-.98)/.27)**6)
 amount=.50 if calf else 1.
 fold=np.zeros_like(d)
 for p0,slant,depth,w in [(.435,.18,.016,.022),(.54,.27,.020,.021),(.655,.12,.010,.017)]:
  s=z-p0-slant*(y-.63);fold+=shoulder*(depth*np.exp(-(s/w)**2)-depth*.40*np.exp(-((s-.035)/(.025))**2))
 for p0,slant,depth,w in [(.900,-.27,.011,.013),(.97,-.25,.010,.012),(1.05,-.32,.008,.011),(1.12,-.20,.007,.013)]:
  s=z-p0-slant*(y-.45);fold+=face*(depth*np.exp(-(s/w)**2)-depth*.33*np.exp(-((s-.025)/.018)**2))
 d+=fold*side*amount
 if detail:
  # Anisotropic, fine intersecting relief follows skin rather than shader noise.
  # Bake from this high field, never displace runtime vertices at micro scale.
  micro=hide_relief(X,calf)
  d+=micro*np.clip((y-.10)/.18,0,1)
 # Independent supported sole plane. High visual source, not collision proxy.
 d=np.maximum(d,.018-y)
 return d

def normals(x,detail=False,calf=False,h=.0007):
 x=np.asarray(x);G=np.stack([(source(x+np.eye(3)[i]*h,detail,calf)-source(x-np.eye(3)[i]*h,detail,calf))/(2*h) for i in range(3)],-1);return G/np.maximum(np.linalg.norm(G,axis=-1,keepdims=True),1e-8)

def generate_grid(calf=False):
 dims=(156,168,238) if not calf else (148,156,214);axes=[np.linspace(a,b,n) for (a,b),n in zip([(-.53,.53),(-.025,1.21),(-1.01,1.36)],dims)];field=np.empty(dims,np.float32);yy,zz=np.meshgrid(axes[1],axes[2],indexing='ij');
 for i,xx in enumerate(axes[0]):
  grid=np.stack((np.full_like(yy,xx),yy,zz),-1);field[i]=source(grid,False,calf)
 return axes,field

def marching(axes,F):
 # Grid-vertex keyed edge crossings, including fixed marching-tetrahedra split.
 # Six tets share diagonals across every neighboring cube, no cracks.
 n=np.array(F.shape);offsets=np.array([[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],int);tet=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];inside=F<0;mins=np.ones(tuple(n-1),bool);maxs=np.zeros(tuple(n-1),bool)
 for x,y,z in offsets:
  sl=inside[x:x+n[0]-1,y:y+n[1]-1,z:z+n[2]-1];mins&=sl;maxs|=sl
 active=np.argwhere(maxs&~mins);V=[];I=[];E={};ny,nz=n[1:]
 def edge(coords,vals,ids,a,b):
  aa,bb=ids[a],ids[b];key=(min(aa,bb),max(aa,bb));q=E.get(key)
  if q is not None:return q
  v0,v1=vals[a],vals[b];t=v0/(v0-v1);p=coords[a]+(coords[b]-coords[a])*t;q=len(V);V.append(p);E[key]=q;return q
 for cell in active:
  vox=cell+offsets;vals=F[vox[:,0],vox[:,1],vox[:,2]];coords=np.stack([axes[i][vox[:,i]] for i in range(3)],-1);ids=((vox[:,0]*ny+vox[:,1])*nz+vox[:,2]).tolist()
  for tt in tet:
   inn=[a for a in tt if vals[a]<0];out=[a for a in tt if vals[a]>=0]
   if not inn or not out:continue
   direction=coords[out].mean(0)-coords[inn].mean(0)
   if len(inn)==1:tris=[[edge(coords,vals,ids,inn[0],a) for a in out]]
   elif len(out)==1:tris=[[edge(coords,vals,ids,a,out[0])for a in inn]]
   else:
    a,b=inn;c,d=out;e=[edge(coords,vals,ids,a,c),edge(coords,vals,ids,a,d),edge(coords,vals,ids,b,d),edge(coords,vals,ids,b,c)];tris=[[e[0],e[1],e[2]],[e[0],e[2],e[3]]]
   for tri in tris:
    u,v,w=[V[i] for i in tri]
    if np.dot(np.cross(v-u,w-u),direction)<0:tri[1],tri[2]=tri[2],tri[1]
    I.append(tri)
 V=np.asarray(V,np.float32);I=np.asarray(I,np.int32);return V,I,len(active)

def report(V,I,F):
 inside=F<0;labels,n=ndimage.label(inside);cnt=np.bincount(labels.ravel())[1:];edges=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[0,2]]]),axis=1);_,ec=np.unique(edges,axis=0,return_counts=True);return dict(vertices=len(V),triangles=len(I),nonmanifoldEdges=int(np.sum(ec!=2)),interiorComponents=n,componentVoxelSizes=sorted(cnt.tolist(),reverse=True)[:6],bbox=[V.min(0).tolist(),V.max(0).tolist()])

def export(calf=False):
 st=time.time();axes,F=generate_grid(calf);print('grid source',calf,F.shape,time.time()-st,flush=True);V,I,active=marching(axes,F);R=report(V,I,F);R['activeCells']=active;R['seconds']=time.time()-st;name='calf' if calf else 'adult';np.savez_compressed(P/f'{name}-high.npz',V=V,I=I,field=F,x=axes[0],y=axes[1],z=axes[2]);(P/f'{name}-high-report.json').write_text(json.dumps(R,indent=2));print(R,flush=True)
 if R['nonmanifoldEdges'] or R['interiorComponents']!=1:raise RuntimeError('invalid high source')
if __name__=='__main__':export(False)
