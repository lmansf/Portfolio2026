#!/usr/bin/env python3
"""Read-only analytical Safari layout study. Uses archived actual road and height export,
not fabricated screenshots. Opaque ellipsoid proxies must be verified in runtime.
Inputs are local former runtime geometry/height exports and output JSON is external.
"""
import argparse,json,math
from pathlib import Path
import numpy as np
from scipy.spatial.distance import cdist
from scipy.interpolate import RegularGridInterpolator

ap=argparse.ArgumentParser()
ap.add_argument('--height-grid', required=True)
ap.add_argument('--ride-audit', required=True)
ap.add_argument('--out',required=True)
args=ap.parse_args()
m=json.loads(Path(args.height_grid).read_text())
old=json.loads(Path(args.ride_audit).read_text())['runs']['after']['geometry']
p=np.asarray(m['road']);start=np.argmin(np.linalg.norm(p-[-1.2,3.6],axis=1))
p=np.vstack([p[start:],p[:start],p[start:start+1]])
S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
L=S[-1];dur=L/.72
def pos(s):
 s=np.asarray(s)
 return np.column_stack([np.interp(s%L,S,p[:,i])for i in(0,1)])
def lineD(P,line):
 a=np.array(line[:-1]);b=np.array(line[1:]);v=b-a
 u=np.clip(np.einsum('ijk,jk->ij',P[:,None,:]-a,v)/np.maximum(np.sum(v*v,axis=1),1e-9),0,1)
 return np.min(np.linalg.norm(P[:,None,:]-a-u[:,:,None]*v,axis=-1),axis=1)
paths=m['paths']+[m['walk']]
targets=[('Canopy',[-7.56,11.57],.82),('Field operations',[-7.61,2.17],1.18),('Archive grove',[-4.77,-5.89],1.19),('Post meadow',[3.13,-6.68],.94),('Zoo overlook',[-1.48,7.59],1.83)]
xy=np.array(m['grid']);xx=np.unique(xy[:,0]);zz=np.unique(xy[:,1]);H=np.full((len(xx),len(zz)),np.nan)
H[np.searchsorted(xx,xy[:,0]),np.searchsorted(zz,xy[:,1])]=xy[:,2]+.02
interp=RegularGridInterpolator((xx,zz),H,bounds_error=False,fill_value=np.nan)
G=xy[(xy[:,2]<.25),:2]
roadD=lineD(G,p)
pathD=np.min([lineD(G,q)for q in paths],axis=0)
coll=np.array(old['colliders']);colD=np.min(cdist(G,coll[:,:2])-coll[:,2],axis=1)
q=np.array([[1.67185,-8.59254],[-9.02490,-4.44642],[12.05142,2.34485],[-5.92562,14.93212],[-.15,9.50],[-.95,11.30],[-8.9216,3.1357]])
dockD=np.min(cdist(G,q),axis=1)
# Protect core rooms; foliage is a physical silhouette with proper trunk collider.
cores=np.array([[*r['center'],r['core']]for r in m['rooms']])
roomD=np.min(cdist(G,cores[:,:2])-cores[:,2],axis=1)
sel=(roadD>=1.45)&(roadD<=4.8)&(pathD>=1.15)&(colD>=.36)&(dockD>=1.4)&(roomD>=.3)
G=G[sel];gy=interp(G)
keep=np.isfinite(gy);G=G[keep];gy=gy[keep]
print('candidate centers',len(G))
# Actual 1.5u approach buffers and 2.1u lay-by exclusion computed from 0.045u
# arc samples. Smooth bounded crest candidates within free intervals, not changes
# to XZ path. Profile values 0..0.4 are above existing walkable datum.
crests=[(0,8.1,.186),(25.9,56.5,.4),(61,82,.4)]
def elev(t):
 t=np.mod(t,dur);v=np.zeros(len(t))
 for a,b,h in crests:
  active=(t>a)&(t<b);v[active]=h*np.sin(np.pi*(t[active]-a)/(b-a))**2
 return v
result={'roadLength':float(L),'nominalSeconds':float(dur),'centers':len(G),'targets':[],'modes':{},'crestIntervals':crests}
for mode in ('A','B'):
 starts=[];ends=[];labels=[];kinds=[];times=[]
 for name,q,y in targets:
  i=np.argmin(np.linalg.norm(p-np.array(q),axis=1));t0=S[i]/.72
  if mode=='A':result['targets'].append({'name':name,'xz':q,'height':y,'centerTime':float(t0)})
  # Three target points; three eye heights are separate sensitivity runs later.
  for kind,ts in [('conceal',np.arange(t0-10,t0-3,.5)),('reveal',np.arange(t0-2.75,t0+2.76,.5))]:
   pp=pos(ts*.72);ey=np.full(len(ts),.64)+(elev(ts) if mode=='B' else 0)
   v=np.array(q)-pp;side=np.column_stack([-v[:,1],v[:,0]]);side/=np.linalg.norm(side,axis=1)[:,None]
   for k,t in enumerate(ts):
    for f in [-.32,0,.32]:
     e=np.array(q)+f*side[k];starts.append([pp[k,0],ey[k],pp[k,1]])
     ends.append([e[0],y+.12 if f==0 else y-.06,e[1]])
     labels.append(name);kinds.append(kind);times.append(float(t%dur))
 a=np.array(starts);b=np.array(ends);labels=np.array(labels);kinds=np.array(kinds)
 rays=b-a
 t=np.linspace(.03,.95,70)
 P=a[:,None,:]+rays[:,None,:]*t[None,:,None]
 h=interp(P[:,:,[0,2]].reshape(-1,2)).reshape(P.shape[:2]);blocked=np.any(h>P[:,:,1],axis=1)
 raw=blocked.copy()
 mats=[]
 for q,y in zip(G,gy):
  center=np.array([q[0],y+1.16,q[1]])
  scale=np.array([.68,.96,.68]);u=(a-center)/scale;v=rays/scale
  t=np.clip(-np.sum(u*v,axis=1)/np.sum(v*v,axis=1),.03,.95)
  hit=np.sum((u+v*t[:,None])**2,axis=1)<=1
  mats.append(hit)
 B=np.array(mats)
 good=kinds=='reveal';bad=~good
 # Never mask any unblocked reveal point.
 sel=~np.any(B[:,good]&~blocked[good],axis=1)
 used=[]
 for j in range(18):
  gain=np.sum(B[:,bad]&~blocked[bad],axis=1)*sel
  if gain.max()==0:break
  k=np.argmax(gain);blocked|=B[k]
  used.append({'xz':G[k].tolist(),'newHidden':int(gain[k]),'y':float(gy[k])})
  sel&=np.linalg.norm(G-G[k],axis=1)>=.9
 print(mode,'selected',used)
 rows=[]
 for name,q,y in targets:
  m=(labels==name);pre=m&bad;rev=m&good
  row={'name':name,'baseAnticipatoryHidden':float(raw[pre].mean()),'candidateAnticipatoryHidden':float(blocked[pre].mean()),'revealVisible':float(1-blocked[rev].mean())}
  rows.append(row);print(row)
 result['modes'][mode]={'candidateCenters':used,'scenes':rows,'anticipatoryHidden':float(blocked[bad].mean()),'revealVisible':float(1-blocked[good].mean())}
 print('all anticipatory hidden',round(blocked[bad].mean(),3),'all desired visible',round(1-blocked[good].mean(),3))
Path(args.out).write_text(json.dumps(result,indent=2))
