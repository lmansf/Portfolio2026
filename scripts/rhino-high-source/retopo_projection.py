from __future__ import annotations
import json,math,time
import numpy as np
from pathlib import Path
from scipy.spatial import cKDTree
from scipy import ndimage
from sculpt_source import source,normals
from PIL import Image,ImageDraw
import os
P=Path(os.environ.get('WREN_RHINO_STUDY','/tmp/wren-rhino-high-study'));P.mkdir(parents=True,exist_ok=True)
def field_grad(x,calf=False,h=.001):
 G=np.stack([(source(x+np.eye(3)[i]*h,False,calf)-source(x-np.eye(3)[i]*h,False,calf))/(2*h) for i in range(3)],-1);return G

def smoothstep(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def project_mesh(data):
 calf=data['calf'];v=np.asarray(data['P']).reshape(-1,3);f=np.asarray(data['I']).reshape(-1,3);x=v.copy();oldn=np.asarray(data['N']).reshape(-1,3);oldnormal=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);oldnormal/=np.maximum(np.linalg.norm(oldnormal,axis=1,keepdims=True),1e-9)
 # Actual skin cage anchor: ground soles and local articulation envelopes must
 # remain protected. Strong profile changes allowed only away from ankle.
 w=smoothstep((v[:,1]-.085)/.13);radius=.115*w
 # preserve thin skin around eye/nostril and horn sockets until attachments fit;
 # eye center can be adjusted separately after ray-contact proof.
 for i in range(16):
  d=source(x,False,calf);g=field_grad(x,calf);step=-d[:,None]*g/np.maximum(np.sum(g*g,axis=1,keepdims=True),.05);length=np.linalg.norm(step,axis=1);step*=np.minimum(1,.018/np.maximum(length,1e-8))[:,None];x+=step*w[:,None];delta=x-v;mag=np.linalg.norm(delta,axis=1);x=v+delta*np.minimum(1,radius/np.maximum(mag,1e-8))[:,None]
 # Preserve triangle orientation at small connected cutouts. Local safe relaxation
 # of displacement only, never random point collapse.
 for it in range(12):
  nn=np.cross(x[f[:,1]]-x[f[:,0]],x[f[:,2]]-x[f[:,0]]);l=np.linalg.norm(nn,axis=1);dot=np.sum(nn*oldnormal,axis=1)/np.maximum(l,1e-9);bad=(dot<.10)|(l<1e-8)
  if not np.any(bad):break
  ids=np.unique(f[bad].ravel());x[ids]=v[ids]+(x[ids]-v[ids])*.65
 nn=np.cross(x[f[:,1]]-x[f[:,0]],x[f[:,2]]-x[f[:,0]]);l=np.linalg.norm(nn,axis=1);dot=np.sum(nn*oldnormal,axis=1)/np.maximum(l,1e-9);d0=np.abs(source(v,False,calf));d1=np.abs(source(x,False,calf));mov=np.linalg.norm(x-v,axis=1)
 R=dict(calf=calf,verts=len(v),tris=len(f),nonpositiveOriginalNormal=int(np.sum(dot<=0)),minNormalDot=float(dot.min()),p95SurfaceOld=float(np.percentile(d0[w>.9],95)),p95SurfaceNew=float(np.percentile(d1[w>.9],95)),medianSurfaceOld=float(np.median(d0[w>.9])),medianSurfaceNew=float(np.median(d1[w>.9])),displacementMax=float(mov.max()),displacementMean=float(mov.mean()),protectedSoleMax=float(mov[v[:,1]<=.085].max()))
 return v,x,f,R

def outline_metrics(old,new,f,V,I):
 # Rasterized orthographic silhouettes only, not simulated lighting/rendering.
 # Fixed axes and scale compare the exact extracted high surface vs cages.
 bounds=[(-1.04,1.39),(-.03,1.22),(-.55,.55)];result=[];imgs=[]
 for axis,coord in [('side',(2,1)),('front',(0,1)),('top',(2,0))]:
  xx,yy=coord;lo=np.minimum(V.min(0),old.min(0))-.03;hi=np.maximum(V.max(0),old.max(0))+.03;scale=475;W=math.ceil((hi[xx]-lo[xx])*scale);H=math.ceil((hi[yy]-lo[yy])*scale)
  def mask(v,tri):
   im=Image.new('1',(W,H));d=ImageDraw.Draw(im);q=np.column_stack(((v[:,xx]-lo[xx])*scale,(hi[yy]-v[:,yy])*scale));q=np.round(q).astype(int);q=q.tolist()
   for a,b,c in tri:d.polygon([tuple(q[a]),tuple(q[b]),tuple(q[c])],fill=1)
   return np.asarray(im).astype(bool)
  high=mask(V,I);a=mask(old,f);b=mask(new,f);edges=[]
  for low in (a,b):
   union=high|low;inter=high&low;iou=inter.sum()/union.sum();# percentile silhouette distance errors; full contour masks only.
   dist=ndimage.distance_transform_edt(~high);rev=ndimage.distance_transform_edt(~low);err=np.concatenate([dist[low&~high],rev[high&~low]])/scale;edges.append({'iou':float(iou),'p95OutsideDistance':float(np.percentile(err,95)) if len(err) else 0,'maxOutsideDistance':float(err.max()) if len(err) else 0})
  result.append({'axis':axis,'old':edges[0],'projected':edges[1]});imgs.append((axis,high,a,b))
 return result,imgs

if __name__=='__main__':
 from scipy import ndimage
 data=json.load(open(P/'cage.json'))[0];old,new,f,R=project_mesh(data);np.savez_compressed(P/'adult-projected-cage.npz',old=old,new=new,f=f);print(R,flush=True);(P/'adult-projection-report.json').write_text(json.dumps(R,indent=2))
 if (P/'adult-high.npz').exists():
  H=np.load(P/'adult-high.npz');M,imgs=outline_metrics(old,new,f,H['V'],H['I']);print(M,flush=True);(P/'adult-silhouette-report.json').write_text(json.dumps(M,indent=2));np.savez_compressed(P/'adult-silhouette-masks.npz',**{f'{axis}-{name}':q for axis,h,a,b in imgs for name,q in [('high',h),('old',a),('new',b)]})
