"""Original continuous field-survey path and carved summit compass floor.
The precise physical path arc length/transverse coordinate is the material
chart, not a globally projected tile grid. Apply the identical function in
both local upper/crest charts, repairing the prior green entry seam.
"""
from pathlib import Path
import math,json,numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world';A=np.array(Image.open(W/'signal-ridgewatch-atlas.webp').convert('RGB'));B=A.copy()
layout=json.loads((W/'signal-morphology-layout.js').read_text().split('export const MORPHOLOGY_LAYOUTS=',1)[1].split(';\nexport const morphologyId=',1)[0])['nautilus-ridgewatch'];route=next(r['p'] for r in layout['villageRoutes'] if r['id']=='watchers-ridge')
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def hsh(i,j,k):return np.mod(np.sin(i*127.1+j*311.7+k*73.2)*43758.5453,1)
def nearest(X,Z):
 D=np.full(X.shape,99.);S=np.zeros(X.shape);T=np.zeros(X.shape);offset=0.
 for a,b in zip(route,route[1:]):
  dx=b[0]-a[0];dz=b[1]-a[1];L=math.hypot(dx,dz);t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(L*L),0,1);d=np.hypot(X-a[0]-dx*t,Z-a[1]-dz*t);m=d<D;D[m]=d[m];S[m]=offset+t[m]*L;T[m]=((X-a[0])*dz-(Z-a[1])*dx)[m]/L;offset+=L
 return D,S,T,offset
# Exact two existing atlas cells share the same world material calculation.
for xa,xb,za,zb,xmn,xmx,zmn,zmx in [(8,1016,1032,1528,-7.8,7.6,-12.6,-3.85),(1032,2040,1032,1528,-.8,8.8,-19.5,-10.4)]:
 X,Z=np.meshgrid(np.linspace(xmn,xmx,xb-xa),np.linspace(zmn,zmx,zb-za));D,S,T,total=nearest(X,Z)
 original=A[za:zb,xa:xb].astype(float);row=np.floor((T+.012)/.235);j=(T+.012)-row*.235;w=.31+.040*(hsh(row,0,61)-.5);off=np.where(row.astype(int)%2==0,.0,w*.5)+(hsh(row,0,66)-.5)*.09;u=(S+off)/w;i=np.floor(u);f=(u-i)*w
 # Slightly chipped edges and believable weathered surface variation follow
 # the actual route tangent. Narrow mortar instead of giant rectangular tiles.
 fx=np.minimum(f,w-f);fy=np.minimum(j,.235-j);edge=np.minimum(fx,fy);chip=np.maximum(0,.026-fx)+np.maximum(0,.021-fy);m=1-smooth(.009,.017,edge);corner=smooth(.027,.040,chip);bevel=smooth(.014,.032,edge)
 val=(hsh(i,row,77)-.5)*.105+.015*np.sin(X*22+Z*7)+.009*np.sin(X*45-Z*27)
 # Sandstone first foot, cool wet quarry stones on ascent, warm survey crest.
 t=smooth(.92,2.50,S);end=smooth(total-2.35,total-.32,S);col=np.array([177,155,119])*(1-t[:,:,None])+np.array([131,143,136])*t[:,:,None];col=col*(1-end[:,:,None])+np.array([157,157,136])*end[:,:,None];col*=1+(val-.19*m-.14*corner+.055*(1-bevel))[:,:,None]
 kerb=np.array([99,112,101])*(1+.028*np.sin(S*27+T*8))[:,:,None]
 trail=(1-smooth(.54,.63,D))*smooth(-.05,.26,S);border=(1-smooth(.66,.77,D))*(1-trail)*smooth(.12,.40,S)
 out=original*(1-border[:,:,None])+kerb*border[:,:,None];out=out*(1-trail[:,:,None])+col*trail[:,:,None]
 # Grounded field relief at actual summit. Concentric cut stone segments and
 # subtle engraved azimuth setting: explicitly a working instrument court.
 dx=X-1.90;dz=Z+13.50;r=np.hypot(dx,dz);a=np.arctan2(dz,dx);ring=np.floor(r/.285);rr=r-ring*.285;sec=np.maximum(6,np.floor(2*np.pi*np.maximum(r,.20)/.29));ang=(a/(2*np.pi)*sec+ring*.50)%1;arc=np.minimum(ang,1-ang)*2*np.pi*np.maximum(r,.20)/sec;seam=1-smooth(.010,.018,np.minimum(np.minimum(rr,.285-rr),arc))
 stone=np.array([166,155,125])*(1+((hsh(ring,np.floor(a/(2*np.pi)*sec+ring*.5),83)-.5)*.085-.16*seam+.013*np.sin(X*37+Z*19)))[:,:,None]
 # Rounded asymmetrical true crest apron, not a circular gameplay path.
 poly=[[.73,-13.98],[.93,-14.46],[1.72,-14.68],[2.54,-14.43],[2.98,-13.83],[2.66,-12.96],[1.85,-12.54],[1.15,-12.87],[.76,-13.34]];inside=np.zeros(X.shape,bool);dist=np.full(X.shape,99.)
 for aa,bb in zip(poly,poly[1:]+poly[:1]):
  vx=bb[0]-aa[0];vz=bb[1]-aa[1];u=np.clip(((X-aa[0])*vx+(Z-aa[1])*vz)/(vx*vx+vz*vz),0,1);dist=np.minimum(dist,np.hypot(X-aa[0]-vx*u,Z-aa[1]-vz*u));
  if abs(vz)>1e-8:inside^=((aa[1]>Z)!=(bb[1]>Z))&(X<vx*(Z-aa[1])/vz+aa[0])
 sd=np.where(inside,-dist,dist);court=1-smooth(-.008,.014,sd);edge=(1-smooth(.065,.085,sd))*(1-court);out=out*(1-edge[:,:,None])+kerb*edge[:,:,None];out=out*(1-court[:,:,None])+stone*court[:,:,None]
 # Real inlaid bronze sighting bearing and subtle calibrated ticks. No glow.
 u=np.array([-4.7,9.0]);u/=np.linalg.norm(u);n=np.array([-u[1],u[0]]);along=dx*u[0]+dz*u[1];side=np.abs(dx*n[0]+dz*n[1]);line=(1-smooth(.014,.025,side))*smooth(-.85,-.78,along)*(1-smooth(.86,.92,along));
 for d in [-.56,-.28,.28,.56]:line=np.maximum(line,(1-smooth(.010,.017,np.abs(along-d)))*(1-smooth(.07,.095,side)))
 # Partial compass arc cut only in the actual stone court, bronze/weathered.
 arc=(1-smooth(.010,.019,np.abs(r-.72)))*court*.5;line=np.maximum(line,arc)*court;out=out*(1-line[:,:,None])+np.array([145,122,80])*line[:,:,None]
 B[za:zb,xa:xb]=np.clip(out,0,255).astype(np.uint8);B[za-8:za,xa:xb]=B[za:za+1,xa:xb];B[zb:zb+8,xa:xb]=B[zb-1:zb,xa:xb];B[za-8:zb+8,xa-8:xa]=B[za-8:zb+8,xa:xa+1];B[za-8:zb+8,xb:xb+8]=B[za-8:zb+8,xb-1:xb]
Image.fromarray(B).save(W/'signal-ridgewatch-fieldwork-atlas.webp',quality=92,method=6);print('fieldwork atlas same 2048x1536', (W/'signal-ridgewatch-fieldwork-atlas.webp').stat().st_size)
