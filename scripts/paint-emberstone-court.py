"""One-sample original maritime beacon courtyard on actual native terrain.
Same exact material function across overlapping world charts; rejected cliff
faces are masked in final separate rim bake. No extra texture allocation.
"""
from pathlib import Path
import math,numpy as np,json
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world';A=np.array(Image.open(W/'signal-ridgewatch-windward-atlas.webp').convert('RGB'));B=A.copy()
env=json.load(open('/tmp/wren-emberstone-environment.json'))['meta']
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
wall=[[-2.70,-5.76],[-2.40,-5.72],[-2.05,-5.65],[-1.80,-5.50],[-1.60,-5.25],[-1.35,-4.90],[-1.30,-4.60],[-1.35,-4.15],[-1.65,-3.80],[-2.20,-3.40],[-2.70,-3.25]]
poly=[[-4.95,-4.90],[-4.40,-5.21],[-3.70,-5.53],[-2.7,-5.78],[-1.82,-5.50],[-1.34,-4.91],[-1.25,-4.42],[-1.4,-4.00],[-1.95,-3.55],[-2.71,-3.32],[-3.5,-3.6],[-4.18,-3.86],[-4.95,-4.08]]
for xa,xb,za,zb,xmn,xmx,zmn,zmx in [(8,752,8,1016,-9.,9.6,-15.,9.4),(1032,2040,8,1016,-7.8,7.5,-4.7,8.4),(8,1016,1032,1528,-7.8,7.6,-12.6,-3.85),(1032,2040,1032,1528,-.8,8.8,-19.5,-10.4)]:
 X,Z=np.meshgrid(np.linspace(xmn,xmx,xb-xa),np.linspace(zmn,zmx,zb-za));D=np.full(X.shape,99.);inside=np.zeros(X.shape,bool)
 for a,b in zip(poly,poly[1:]+poly[:1]):
  vx,vz=b[0]-a[0],b[1]-a[1];u=np.clip(((X-a[0])*vx+(Z-a[1])*vz)/(vx*vx+vz*vz),0,1);D=np.minimum(D,np.hypot(X-a[0]-vx*u,Z-a[1]-vz*u))
  if abs(vz)>1e-8:inside^=((a[1]>Z)!=(b[1]>Z))&(X<vx*(Z-a[1])/vz+a[0])
 S=np.where(inside,-D,D);court=1-smooth(-.015,.015,S);border=(1-smooth(.045,.085,S))*(1-court)
 # True stone courses radial to foundation and one deliberate broad old
 # granite step/trim, not a circular journey path. Path entrance left.
 dx=X+2.8;dz=Z+4.5;r=np.hypot(dx,dz);a=np.arctan2(dz,dx);q=np.floor(r/.22);rr=r-q*.22;count=np.maximum(8,np.floor(2*math.pi*np.maximum(r,.24)/.29));u=a/math.tau*count+(q%2)*.5;f=u-np.floor(u);edge=np.minimum(np.minimum(rr,.22-rr),np.minimum(f,1-f)*2*math.pi*np.maximum(r,.24)/count);seam=1-smooth(.008,.018,edge)
 h=(np.sin(q*127.1+np.floor(u)*311.7)*43758.5453)%1;grain=.014*np.sin(X*33+Z*41)+.010*np.sin(X*81-Z*37)
 stone=np.array([165,151,124])*(1+(h-.5)*.08+grain-.18*seam)[:,:,None]
 # Deep bed contact at the actual foundation; low dark shadow behind
 # retaining wall. No globally painted spotlight.
 shade=.22*np.exp(-((r-1.12)/.18)**2)
 for A0,B0 in zip(wall,wall[1:]):
  vx,vz=B0[0]-A0[0],B0[1]-A0[1];t=np.clip(((X-A0[0])*vx+(Z-A0[1])*vz)/(vx*vx+vz*vz),0,1);d=np.hypot(X-A0[0]-vx*t,Z-A0[1]-vz*t);shade=np.maximum(shade,.18*np.exp(-(d/.14)**2))
 stone*=1-shade[:,:,None];original=A[za:zb,xa:xb].astype(float);out=original*(1-border[:,:,None])+np.array([99,99,86])*border[:,:,None];out=out*(1-court[:,:,None])+stone*court[:,:,None]
 B[za:zb,xa:xb]=np.clip(out,0,255).astype(np.uint8);B[za-8:za,xa:xb]=B[za:za+1,xa:xb];B[zb:zb+8,xa:xb]=B[zb-1:zb,xa:xb];B[za-8:zb+8,xa-8:xa]=B[za-8:zb+8,xa:xa+1];B[za-8:zb+8,xb:xb+8]=B[za-8:zb+8,xb-1:xb]
Image.fromarray(B).save(W/'signal-ridgewatch-emberstone-atlas.webp',quality=92,method=6)
