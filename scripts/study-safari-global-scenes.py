#!/usr/bin/env python3
"""Second-pass geometry-only placement study: choose actual terrain-aligned ecological
scene hero sites, then broad planted screens. Uses the locked, original 7 s
anticipatory / 5.5 s reveal ray windows; don't move goalposts to 'pass'.
"""
import argparse,json,math
from pathlib import Path
import numpy as np
from scipy.spatial.distance import cdist
from scipy.interpolate import RegularGridInterpolator
from scipy.spatial import cKDTree
ap=argparse.ArgumentParser();ap.add_argument('--height-grid',required=True);ap.add_argument('--ride-audit',required=True);ap.add_argument('--out',required=True)
arg=ap.parse_args()
m=json.loads(Path(arg.height_grid).read_text());old=json.loads(Path(arg.ride_audit).read_text())['runs']['after']['geometry']
p=np.asarray(m['road']);i0=np.argmin(np.linalg.norm(p-[-1.2,3.6],axis=1));p=np.vstack([p[i0:],p[:i0],p[i0:i0+1]]);S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];L=S[-1];dur=L/.72
d=np.arange(0,L,.06);road=np.column_stack([np.interp(d%L,S,p[:,i])for i in(0,1)]);tang=np.column_stack([np.interp((d+.12)%L,S,p[:,i])-np.interp((d-.12)%L,S,p[:,i])for i in(0,1)]);tang/=np.linalg.norm(tang,axis=1)[:,None]
def pos(s):
 s=np.asarray(s);return np.column_stack([np.interp(s%L,S,p[:,i])for i in(0,1)])
def lineD(P,line):
 a=np.array(line[:-1]);b=np.array(line[1:]);v=b-a;u=np.clip(np.einsum('ijk,jk->ij',P[:,None,:]-a,v)/np.maximum(np.sum(v*v,axis=1),1e-9),0,1);return np.min(np.linalg.norm(P[:,None,:]-a-u[:,:,None]*v,axis=-1),axis=1)
paths=m['paths']+[m['walk']];xy=np.array(m['grid']);xx=np.unique(xy[:,0]);zz=np.unique(xy[:,1]);HH=np.full((len(xx),len(zz)),np.nan);HH[np.searchsorted(xx,xy[:,0]),np.searchsorted(zz,xy[:,1])]=xy[:,2]+.02
interp=RegularGridInterpolator((xx,zz),HH,bounds_error=False,fill_value=np.nan)
G=xy[(xy[:,2]<.25),:2];rd,ix=cKDTree(road).query(G);pathD=np.min([lineD(G,q)for q in paths],axis=0)
coll=np.array(old['colliders']);colD=np.min(cdist(G,coll[:,:2])-coll[:,2],axis=1)
q=np.array([[1.67185,-8.59254],[-9.02490,-4.44642],[12.05142,2.34485],[-5.92562,14.93212],[-.15,9.50],[-.95,11.30],[-8.9216,3.1357]])
dockD=np.min(cdist(G,q),axis=1);cores=np.array([[*r['center'],r['core']]for r in m['rooms']]);roomD=np.min(cdist(G,cores[:,:2])-cores[:,2],axis=1)
tangent=tang[ix];normal=np.column_stack([-tangent[:,1],tangent[:,0]]);side=np.sum((G-road[ix])*normal,axis=1);gt=d[ix]/.72
# Screen crowns broad tangential clusters (1.12 x .64 radius), toe profile
# narrower than planting. Protect physical road/trails, named structures,
# reserve cores; verify precise geometry before use.
bigColl=coll[coll[:,2]>.50]
largeD=np.min(cdist(G,bigColl[:,:2])-bigColl[:,2],axis=1)
scr=(rd>=1.52)&(rd<=5.3)&(pathD>=1.28)&(largeD>=.42)&(dockD>=1.75)&(roomD>=.40)
# Evaluate the full conservative footprint against paths by sampling four
# along-axis shoulder extremities. A physically plausible foliage mass.
ids=np.flatnonzero(scr)
pts=np.concatenate([G[ids]+tangent[ids]*s1+normal[ids]*s2 for s1,s2 in [(+.94,0),(-.94,0),(+1.45,0),(-1.45,0),(0,.55),(0,-.55),(.94,.36),(.94,-.36),(-.94,.36),(-.94,-.36)]])
valid=np.min([lineD(pts,q)for q in paths],axis=0)>.78
valid&=cKDTree(road).query(pts)[0]>1.00
valid&=np.isfinite(interp(pts))
scr[ids]&=valid.reshape(10,-1).all(axis=0)
C=G[scr];CY=interp(C);CT=tangent[scr];CN=normal[scr];CS=gt[scr];print('screen candidates',len(C))
# Choose ecological focal sites outside protected route/minimum clearances. A
# marker/camera trap needs pedestrian approach and space for actual tree.
sites=(rd>=1.95)&(rd<=4.15)&(pathD>=1.05)&(pathD<=3.6)&(colD>=.65)&(dockD>=1.45)&(roomD>=.35)
names=['Canopy station','Field operations','Cherry glade','Wet meadow','Zoo overlook']
windows=[(0,9.0,0),(13,19,1),(27,37,1),(43,53,1),(67,85,0)]
# Five scene labels are original; the existing actual careers stay in place.
# Field operations is a fixed, verified career asset. Other targets can be
# reshaped from available landscape with real approach before art.
heroH=[.90,1.18,1.50,.85,1.30];heroW=[.30,.32,.42,.40,.40]
fixed={1:(np.array([-7.61,2.17]),15.43)}
crests=[(0,8.1,.186),(25.9,56.5,.4),(61,82,.4)]
def elev(t):
 t=np.asarray(t)%dur;v=np.zeros(len(t))
 for a,b,h in crests:
  m=(t>a)&(t<b);v[m]=h*np.sin(np.pi*(t[m]-a)/(b-a))**2
 return v
def rayset(q,t0,height,half,mode):
 starts=[];ends=[];kinds=[]
 for kind,ts in [('conceal',np.arange(t0-10,t0-3,.5)),('reveal',np.arange(t0-2.75,t0+2.76,.5))]:
  pp=pos(ts*.72);ey=np.full(len(ts),.64)+(elev(ts) if mode=='B' else 0)
  z=np.array(q)-pp;side=np.column_stack([-z[:,1],z[:,0]]);side/=np.linalg.norm(side,axis=1)[:,None]
  for k,t in enumerate(ts):
   for f in [-half,0,half]:
    e=np.array(q)+f*side[k];starts.append([pp[k,0],ey[k],pp[k,1]])
    ends.append([e[0],height+.12 if f==0 else height-.06,e[1]])
    kinds.append(kind=='reveal')
 a=np.array(starts);b=np.array(ends);good=np.array(kinds);v=b-a
 t=np.linspace(.03,.95,55);P=a[:,None,:]+v[:,None,:]*t[None,:,None]
 h=interp(P[:,:,[0,2]].reshape(-1,2)).reshape(P.shape[:2]);base=np.any(h>P[:,:,1],axis=1)
 return a,v,good,base
def hits(a,v,ids):
 # Each candidate is a deliberately broad, sloping-bank crown silhouette:
 # local tangent/normal/vertical radius 1.12/.64/1.1, center 1.4 above terrain.
 c=C[ids];ct=CT[ids];cn=CN[ids];r=np.array([1.55,.75,1.25])
 uxz=a[None,:,[0,2]]-c[:,None,:];vxz=v[:,[0,2]]
 U=np.stack([np.einsum('brj,bj->br',uxz,ct),np.einsum('brj,bj->br',uxz,cn),a[None,:,1]-CY[ids,None]-1.40],axis=-1)/r
 V=np.stack([ct@vxz.T,cn@vxz.T,np.broadcast_to(v[None,:,1],(len(ids),len(v)))],axis=-1)/r
 T=np.clip(-np.sum(U*V,axis=-1)/np.sum(V*V,axis=-1),.03,.95)
 return np.sum((U+V*T[:,:,None])**2,axis=-1)<=1
results={'L':float(L),'seconds':float(dur),'screenChoices':len(C),'modes':{}}
for mode in ['A','B']:
 chosen=[];usedGlobal=[];prior=[]
 for j in [1,0,2,3,4]:
  lo,hi,si=windows[j]
  opts=np.flatnonzero(sites&(gt>=lo)&(gt<=hi)&((si*side>0)|(si==0)))
  if j==1:options=[fixed[j]]
  else:options=[(G[k],gt[k])for k in opts[::2]]
  # preserve site location as actual known support
  choices=[]
  for q,t0 in options:
   h=heroH[j]+float(np.nan_to_num(interp(q),nan=.02).item())
   a,v,good,base=rayset(q,t0,h,heroW[j],mode);bad=~good
   existing=(np.any(hits(a,v,np.array(usedGlobal,dtype=int)),axis=0) if usedGlobal else np.zeros(len(good),dtype=bool))
   base=base|existing
   if base[good].mean()>.02:continue
   allids=np.flatnonzero((np.linalg.norm(C-q,axis=1)>=2.0)&(np.abs((CS-t0+dur/2)%dur-dur/2)<15)&(np.linalg.norm(C-q,axis=1)<8.0))
   if not len(allids):continue
   B=hits(a,v,allids);available=~np.any(B[:,good]&~base[good],axis=1)
   for aa,vv,gg,bb in prior:
    available&=~np.any(hits(aa,vv,allids)[:,gg]&~bb[gg],axis=1)
   if usedGlobal:
    available&=np.min(cdist(C[allids],C[usedGlobal]),axis=1)>.8
   hidden=base.copy();use=[]
   for k in range(5):
    gain=np.sum(B[:,bad]&~hidden[bad],axis=1)*available
    if not gain.max():break
    h0=np.argmax(gain);idx=allids[h0];hidden|=B[h0];use.append(int(idx))
    available&=np.linalg.norm(C[allids]-C[idx],axis=1)>=1.05
   score=hidden[bad].mean()-.015*len(use)
   choices.append((score,q,t0,use,hidden[bad].mean(),1-hidden[good].mean(),float(base[bad].mean())))
  if not choices:raise RuntimeError(names[j]+' no feasible target')
  score,q,t0,use,conceal,reveal,base=max(choices,key=lambda x:x[0])
  usedGlobal.extend(use)
  aa,vv,gg,bb=rayset(q,t0,heroH[j]+float(np.nan_to_num(interp(q),nan=.02).item()),heroW[j],mode)
  prior.append((aa,vv,gg,bb))
  chosen.append({'name':names[j],'xz':q.tolist(),'t':float(t0),'h':heroH[j],'width':heroW[j],'screens':use,'conceal':float(conceal),'reveal':float(reveal),'base':base})
  print(mode,names[j],'opts',len(options),'site',q.tolist(),'t',round(t0,2),'screens',C[use].tolist(),'hide',round(conceal,3),'reveal',reveal)
 # Cross-scene check (all banks, not scene-by-scene individual selection).
 chosen.sort(key=lambda x:x['t'])
 allids=np.unique([i for x in chosen for i in x['screens']])
 for x in chosen:
  a,v,good,base=rayset(x['xz'],x['t'],x['h']+float(np.nan_to_num(interp(x['xz']),nan=.02).item()),x['width'],mode);hide=base|np.any(hits(a,v,allids),axis=0)
  x.update(combinedHide=float(hide[~good].mean()),combinedReveal=float(1-hide[good].mean()))
  x['screens']=[C[k].tolist()for k in x['screens']]
 print('combined',mode,[(x['name'],round(x['combinedHide'],3),round(x['combinedReveal'],3))for x in chosen])
 results['modes'][mode]={'scenes':chosen,'screens':[{'xz':C[k].tolist(),'tangent':CT[k].tolist(),'ground':float(CY[k])}for k in allids],'conceal':float(np.mean([x['combinedHide']for x in chosen])),'reveal':float(np.mean([x['combinedReveal']for x in chosen]))}
Path(arg.out).write_text(json.dumps(results,indent=2))
