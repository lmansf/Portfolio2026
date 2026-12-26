from __future__ import annotations
import numpy as np,json, math,time
from pathlib import Path
from scipy import ndimage
from PIL import Image
from sculpt_source import source,normals,value_noise
from retopo_projection import field_grad
import os
P=Path(os.environ.get('WREN_RHINO_STUDY','/tmp/wren-rhino-high-study'));P.mkdir(parents=True,exist_ok=True);SIZE=512;PAD=4
ADULT=np.array([[-.90,.62],[-.81,.63],[-.66,.65],[-.49,.66],[-.30,.665],[-.10,.67],[.09,.693],[.23,.724],[.39,.737],[.54,.685],[.66,.625],[.76,.565],[.85,.519],[.96,.450],[1.09,.390],[1.21,.370],[1.27,.370]])
CALF=np.array([[-.79,.61],[-.71,.62],[-.59,.63],[-.44,.635],[-.25,.641],[-.07,.642],[.09,.65],[.23,.664],[.38,.666],[.48,.631],[.59,.595],[.68,.563],[.76,.524],[.87,.467],[.98,.427],[1.09,.412],[1.15,.412]])
def around(a,c):return (a-c+np.pi)%(2*np.pi)-np.pi

def chart_data(data):
 v=np.asarray(data['P']).reshape(-1,3);tri=np.asarray(data['I']).reshape(-1,3);skin=np.asarray(data['S']).reshape(-1,4);w=np.asarray(data['W']).reshape(-1,4);calf=data['calf'];rings=CALF if calf else ADULT;hip=np.asarray(data['hip']);x,y,z=v.T;legWeight=np.stack([np.sum(w*np.isin(skin,[k+1,k+7,k+11]),axis=1) for k in range(4)],1);bodyA=np.arctan2(y-np.interp(z,rings[:,0],rings[:,1]),x);coord=np.empty((len(tri),3,2));charts=np.zeros(len(tri),int)
 # Trace the authored topological rings rather than projecting leg y/z
 # positions (which fold at elbow and hock). This unwrap is independent of
 # sculpt displacement and produces a genuine skin chart without overlaps.
 legUV=[];n=24;base=len(rings)*n
 for k in range(4):
  right=k%2==1;fore=k>=2;lo=7 if fore else 2;hi=9 if fore else 4;a0=math.floor(n*(.80 if right else .57));b0=a0+3
  boundary=[j*n+i for j in range(lo,hi+1) for i in range(a0,b0+1) if j in (lo,hi) or i in(a0,b0)];center=v[boundary][:,[0,2]].mean(0);ang=np.arctan2(v[boundary,2]-center[1],v[boundary,0]-center[0]);order=np.argsort(ang);boundary=np.asarray(boundary)[order];ang=ang[order];assert len(ang)==10
  D={int(i):(0.,float(t)) for i,t in zip(boundary,ang)};first=base+k*100;ix=first;aa=ang
  for row in range(8):
   if row==6:
    aa=np.ravel(np.column_stack((ang,(ang+np.roll(ang,-1)+np.array([0]*9+[2*np.pi]))*.5)))
   for q in aa:D[ix]=((row+1)/8.,float(q));ix+=1
  assert ix==first+100;legUV.append(D)
 for i,ids in enumerate(tri):
  p=v[ids];lw=legWeight[ids].sum(0);k=np.argmax(lw)
  if lw[k]>.04:
   D=legUV[k];sole=np.all(ids>=base+k*100+80)&np.all(ids<base+k*100+100)
   if sole:charts[i]=14+k;coord[i]=p[:,[0,2]];continue
   entries=[]
   for j in ids:
    if j in D:entries.append(D[j]);continue
    # Shared-edge adaptive midpoint on a body aperture. Nearest authored ring
    # points give stable seam coordinate without changing chart topology.
    candidates=np.asarray(list(D.keys()));dist=np.linalg.norm(v[candidates]-v[j],axis=1);best=candidates[np.argsort(dist)[:2]];r0,a1=D[int(best[0])];r1,a2=D[int(best[1])];entries.append(((r0+r1)/2,float(np.angle(np.exp(1j*np.array([a1,a2])).mean()))))
   entries=np.asarray(entries);a=entries[:,1];mid=np.angle(np.exp(1j*a).mean());c0=0 if np.cos(mid)>=0 else np.pi;h=0 if c0==0 else 1;charts[i]=4+2*k+h;coord[i,:,0]=entries[:,0];coord[i,:,1]=around(a,c0)
  elif np.ptp(p[:,2])<.002 and (np.mean(p[:,2])<rings[0,0]+.005 or np.mean(p[:,2])>rings[-1,0]-.005):
   charts[i]=12+int(np.mean(p[:,2])>0);coord[i]=p[:,[0,1]]
  else:
   a=bodyA[ids];mid=np.angle(np.exp(1j*a).mean());k=int(np.round(mid/(np.pi/2)))%4;c0=k*np.pi/2;charts[i]=k;coord[i,:,0]=p[:,2];coord[i,:,1]=around(a,c0)
 # Fixed shared atlas halves. Six isolated small cap charts avoid collapsing
 # the flat muzzle/haunch/sole triangles into cylindrical seam lines.
 v0=256 if calf else 0;rects={0:(4,v0+4,243,55),2:(261,v0+4,247,55),1:(4,v0+64,243,54),3:(261,v0+64,247,54)}
 for i in range(8):rects[4+i]=(4+(i%4)*126,v0+124+(i//4)*42,122,39)
 for i in range(6):rects[12+i]=(4+i*84,v0+210,80,42)
 pixels=np.zeros_like(coord)
 for k,b in rects.items():
  q=coord[charts==k];lo=q.reshape(-1,2).min(0);hi=q.reshape(-1,2).max(0);u=(q-lo)/np.maximum(hi-lo,1e-7);xx,yy,W,H=b;pixels[charts==k]=[xx+PAD,yy+PAD]+u*[W-2*PAD,H-2*PAD]
 uv=pixels.copy();uv[:,:,0]=(uv[:,:,0]+.5)/SIZE;uv[:,:,1]=1-(uv[:,:,1]+.5)/SIZE
 return charts,pixels,uv,rects

def raster(pixels,charts):
 # Exact centers and positive barycentric UV intersection. Distinct triangle
 # interiors must not overlap. Shared edge/pixel ties do not count.
 owner=np.full((SIZE,SIZE),-1,np.int32);weights=np.zeros((SIZE,SIZE,3),np.float32);chartImg=np.full((SIZE,SIZE),-1,np.int16);overlap=np.zeros((SIZE,SIZE),bool);deg=[];hit=np.zeros(len(pixels),int)
 for i,q in enumerate(pixels):
  a,b,c=q;ab=b-a;ac=c-a;det=ab[0]*ac[1]-ab[1]*ac[0]
  if abs(det)<1e-7:deg.append(i);continue
  lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int);x0,y0=np.maximum(lo,0);x1,y1=np.minimum(hi,SIZE-1);xx,yy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));dx=xx-a[0];dy=yy-a[1];u=(dx*ac[1]-dy*ac[0])/det;v=(ab[0]*dy-ab[1]*dx)/det;U=np.stack((1-u-v,u,v),-1);valid=np.min(U,axis=-1)>=-.00001;hit[i]=int(valid.sum());O=owner[y0:y1+1,x0:x1+1];W=weights[y0:y1+1,x0:x1+1];E=overlap[y0:y1+1,x0:x1+1];C=chartImg[y0:y1+1,x0:x1+1];old=O>=0;inter=np.min(U,axis=-1)>.025;oldInterior=np.min(W,axis=-1)>.025;E|=valid&old&inter&oldInterior;assign=valid&(~old|((np.min(U,axis=-1)>np.min(W,axis=-1))));O[assign]=i;W[assign]=U[assign];C[assign]=charts[i]
 return owner,weights,chartImg,overlap,deg,hit

def stats(data,uv):
 charts,pixels,_,rects=uv;O,W,C,E,d,h=raster(pixels,charts);return {'calf':data['calf'],'texels':int((O>=0).sum()),'overlappingInteriorTexels':int(E.sum()),'overlapRate':float(E.sum()/max(1,(O>=0).sum())),'degenerateTriangles':len(d),'zeroCoveredTriangles':int(np.sum(h==0)),'triangles':len(h),'charts':{str(k):{'triangles':int((charts==k).sum()),'interiorOverlap':int((E&(C==k)).sum()),'texels':int((C==k).sum())} for k in rects}}

if __name__=='__main__':
 data=json.load(open(P/'cage.json'))[0];uv=chart_data(data);R=stats(data,uv);print(json.dumps(R,indent=2));(P/'adult-uv-report.json').write_text(json.dumps(R,indent=2));np.savez_compressed(P/'adult-uv.npz',charts=uv[0],pixels=uv[1],uv=uv[2])

def vertex_normals(P,F):
 n=np.zeros_like(P);faceN=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
 for k in range(3):np.add.at(n,F[:,k],faceN)
 return n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-8)
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-8)
def albedo(p,calf):
 x,y,z=p.T;side=np.clip((np.abs(x)-.09)/.15,0,1);body=np.array([137,145,139] if calf else [126,136,132],float);base=np.tile(body,(len(p),1));dark=np.array([94,100,93]);sun=np.array([165,169,157]);mud=np.array([109,99,83]);f=np.clip((y-.48)/.65,0,1)*.29;base=base*(1-f[:,None])+sun*f[:,None];f=np.clip((.46-y)/.46,0,1)*.25;base=base*(1-f[:,None])+dark*f[:,None];noise=.5+.23*np.sin(x*22+z*13+np.sin(y*15))+.22*np.cos(y*17-z*11);f=np.clip((.30-y)/.27,0,1)*(.55+.23*noise);base=base*(1-f[:,None])+mud*f[:,None]
 shoulder=np.exp(-((y-.67)/.30)**6)*np.exp(-((z-.48)/.30)**6);face=np.exp(-((y-.46)/.19)**6)*np.exp(-((z-.98)/.27)**6);dirt=np.zeros(len(p));ridge=np.zeros(len(p))
 for pos,slope,depth,w in[(.435,.18,.95,.024),(.54,.27,1.,.024),(.655,.12,.64,.017)]:
  s=z-pos-slope*(y-.63);dirt+=shoulder*depth*np.exp(-(s/w)**2);ridge+=shoulder*np.exp(-((s-.030)/.023)**2)*.45
 for pos,slope,depth,w in[(.900,-.27,.72,.017),(.97,-.25,.75,.016),(1.05,-.32,.70,.014),(1.12,-.20,.66,.014)]:
  s=z-pos-slope*(y-.45);dirt+=face*depth*np.exp(-(s/w)**2);ridge+=face*np.exp(-((s-.022)/.018)**2)*.34
 f=np.clip(dirt*side*(.14 if calf else .24),0,.5);base=base*(1-f[:,None])+np.array([72,77,69])*f[:,None];f=np.clip(ridge*side*(.10 if calf else .18),0,.25);base=base*(1-f[:,None])+sun*f[:,None]
 # Small directional skin variation (not leopard-like spotting), more subtle
 # for the calf and at broad open surfaces. Actual high relief baked separately.
 warp=np.stack([value_noise(p*8.3,k)-.5 for k in (11,37,83)],-1);grain=value_noise(p*np.array([29.,37.,31.])+warp*2.1,17)-.5;dust=value_noise(p*14.8+warp,71)-.5;base+=grain[:,None]*(2.0 if calf else 3.7);base+=dust[:,None]*(3.1 if calf else 4.5);base+=(noise-.5)[:,None]*(4 if calf else 6)
 # Natural darker toe plates are contiguous with the real three-toed shell.
 return np.clip(base,0,255).astype(np.uint8)

def bake_body(data,projected,uv):
 calf=data['calf'];charts,pixels,UV,rects=uv;F=np.asarray(data['I']).reshape(-1,3);P0=projected;N0=vertex_normals(P0,F);O,W,C,E,deg,hit=raster(pixels,charts);assert E.sum()==0 and len(deg)==0
 y,x=np.where(O>=0);ids=O[y,x];w=W[y,x];q=np.sum(P0[F[ids]]*w[:,:,None],axis=1);lowN=unit(np.sum(N0[F[ids]]*w[:,:,None],axis=1));qHigh=q.copy();textureNormal=np.zeros_like(q);texColor=albedo(q,calf);preErr=[];postErr=[];movement=[];badZ=0;protected=0
 t=UV;edge1=P0[F[:,1]]-P0[F[:,0]];edge2=P0[F[:,2]]-P0[F[:,0]];du=t[:,1]-t[:,0];dv=t[:,2]-t[:,0];det=du[:,0]*dv[:,1]-du[:,1]*dv[:,0];Tbase=(edge1*dv[:,1,None]-edge2*du[:,1,None])/det[:,None];Bbase=(edge2*du[:,0,None]-edge1*dv[:,0,None])/det[:,None]
 for start in range(0,len(y),4096):
  sl=slice(start,start+4096);a=q[sl];b=a.copy();ln=lowN[sl];guard=a[:,1]<.092;protected+=int(guard.sum());baseD=source(a,False,calf);preErr.extend(abs(baseD).tolist());
  for j in range(5):
   D=source(b,False,calf);G=field_grad(b,calf);step=-D[:,None]*G/np.maximum(np.sum(G*G,axis=1,keepdims=True),.05);l=np.linalg.norm(step,axis=1);step*=np.minimum(1,.018/np.maximum(l,1e-8))[:,None];b+=step;delta=b-a;l=np.linalg.norm(delta,axis=1);b=a+delta*np.minimum(1,.050/np.maximum(l,1e-8))[:,None]
  d=abs(source(b,False,calf));postErr.extend(d.tolist());movement.extend(np.linalg.norm(b-a,axis=1).tolist());nh=normals(b,True,calf);nh[guard]=ln[guard];qHigh[sl]=b
  # Construct per-face tangent orientation, orthogonal to interpolated low
  # normal. This is the convention used by the runtime normalMap derivative frame.
  tt=Tbase[ids[sl]];tt=unit(tt-ln*np.sum(tt*ln,axis=1,keepdims=True));bb=np.cross(ln,tt);hand=np.sign(np.sum(bb*Bbase[ids[sl]],axis=1));bb*=hand[:,None];xyz=np.stack([np.sum(nh*tt,axis=1),np.sum(nh*bb,axis=1),np.sum(nh*ln,axis=1)],-1);badZ+=int(np.sum(xyz[:,2]<.15));xyz[:,2]=np.maximum(.15,xyz[:,2]);textureNormal[sl]=unit(xyz);texColor[sl]=albedo(b,calf)
  if start==0 or (start//4096)%10==0:print('baked',calf,min(start+4096,len(y)),'/',len(y),flush=True)
 # Fill padding per isolated chart with closest occupied texel. Neutral white
 # and flat normal outside rectangles reserved for existing rigid attachments.
 base=np.full((SIZE,SIZE,3),255,np.uint8);norm=np.empty((SIZE,SIZE,3),np.uint8);norm[:]=[128,128,255];base[y,x]=texColor;norm[y,x]=np.clip(np.round((textureNormal*.5+.5)*255),0,255).astype(np.uint8)
 for k,(x0,y0,ww,hh) in rects.items():
  cut=(slice(y0,y0+hh+1),slice(x0,x0+ww+1));valid=C[cut]==k;dist,index=ndimage.distance_transform_edt(~valid,return_indices=True);fill=(~valid)&(dist<=4.25);A=base[cut];B=norm[cut];A[fill]=A[tuple(index[:,fill])];B[fill]=B[tuple(index[:,fill])]
 postErr=np.array(postErr);preErr=np.array(preErr);move=np.asarray(movement);guard=q[:,1]<.092;eligible=~guard
 R={'calf':calf,'occupiedTexels':len(y),'protectedSoleTexels':protected,'highProjectionP95Before':float(np.percentile(preErr[eligible],95)),'highProjectionP95After':float(np.percentile(postErr[eligible],95)),'highSurfaceCoverageWithin005':float(np.mean(postErr[eligible]<.005)),'highSurfaceCoverageWithin01':float(np.mean(postErr[eligible]<.01)),'maxMove':float(move.max()),'tangentNormalClampRate':badZ/len(y),'uvOverlap':int(E.sum()),'zeroUVTriangles':len(deg),'coverageFaces':float(np.mean(hit>0)),'paddedPixels':int(np.sum(np.any(base<255,axis=2))),'texelCharts':18}
 return base,norm,R
