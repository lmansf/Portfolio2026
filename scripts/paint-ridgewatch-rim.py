"""Exact native cliff/top optical separation from actual movement eligibility.
No topology rewrite or hard per-face color. Rasterize the certified rejected
face union in world XZ, expand conservatively, blend ONLY outward on supported
side. The same mineral pigment and mask are sampled in all four padded atlas
charts. Actual unsupported rock never receives inviting turf or path pigment.
"""
from pathlib import Path
import base64,json,math,os,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world';data=json.loads((W/'signal-morphology-data.js').read_text().split('export const SIGNAL_MORPHOLOGY_DATA=',1)[1].strip()[:-1])['nautilus-ridgewatch'];dec=lambda k,d:np.frombuffer(base64.b64decode(data[k]),dtype=d)
V=dec('positions','<f4').reshape(-1,3);F=dec('faces','<u2').reshape(-1,3);R=dec('role','u1');bad=V[F[R==8]]
# Canonical continuous physical surface chart at .0125u resolution.
x0,x1,z0,z1=-9.,9.8,-19.6,9.5;ppm=80;nx=int((x1-x0)*ppm)+1;nz=int((z1-z0)*ppm)+1
im=Image.new('1',(nx,nz));draw=ImageDraw.Draw(im)
for tri in bad:draw.polygon([(float((p[0]-x0)*ppm),float((p[2]-z0)*ppm)) for p in tri],fill=1)
mask=np.asarray(im,dtype=bool);core=ndimage.binary_dilation(mask,iterations=2);dist=ndimage.distance_transform_edt(~core)/ppm
# 0.24u mineral scree edge on supported land only. Never dilute invalid core.
t=np.clip(dist/.24,0,1);opacity=1-t*t*(3-2*t)
emberstone=os.getenv('EMBERSTONE')=='1';windward=os.getenv('WINDWARD')=='1';fieldwork=os.getenv('FIELDWORK')=='1';A=np.array(Image.open(W/('signal-ridgewatch-emberstone-atlas.webp' if emberstone else 'signal-ridgewatch-windward-atlas.webp' if windward else 'signal-ridgewatch-fieldwork-atlas.webp' if fieldwork else 'signal-ridgewatch-atlas.webp')).convert('RGB'));B=A.copy();charts=[(8,752,8,1016,-9.,9.6,-15.,9.4),(1032,2040,8,1016,-7.8,7.5,-4.7,8.4),(8,1016,1032,1528,-7.8,7.6,-12.6,-3.85),(1032,2040,1032,1528,-.8,8.8,-19.5,-10.4)]
# Bake all charts directly from continuous true geometry, with authored
# subdued vertical mineral bands, pale chipped schist and local lichen tint.
for xa,xb,za,zb,xmn,xmx,zmn,zmx in charts:
 X,Z=np.meshgrid(np.linspace(xmn,xmx,xb-xa),np.linspace(zmn,zmx,zb-za));m=ndimage.map_coordinates(opacity,[(Z-z0)*ppm,(X-x0)*ppm],order=1,mode='nearest');
 q=np.sin(X*4.5+Z*1.65+.25*np.sin(Z*3.2))*.035+np.sin(X*15.7-Z*8.2)*.011+np.sin(X*.62-Z*.81)*.043
 rock=np.broadcast_to(np.array([105,115,114],float),X.shape+(3,)).copy()*(1+q[:,:,None]);rock[:,:,0]+=3*np.sin(Z*.42+X*.3);rock[:,:,1]+=2*np.sin(X*.48-Z*.58)
 B[za:zb,xa:xb]=np.clip(A[za:zb,xa:xb]*(1-m[:,:,None])+rock*m[:,:,None],0,255).astype(np.uint8)
 # Replicate 8px padding without crossing neighboring UV cells.
 B[za-8:za,xa:xb]=B[za:za+1,xa:xb];B[zb:zb+8,xa:xb]=B[zb-1:zb,xa:xb];B[za-8:zb+8,xa-8:xa]=B[za-8:zb+8,xa:xa+1];B[za-8:zb+8,xb:xb+8]=B[za-8:zb+8,xb-1:xb]
Image.fromarray(B).save(W/('signal-ridgewatch-emberstone-rim-atlas.webp' if emberstone else 'signal-ridgewatch-windward-rim-atlas.webp' if windward else 'signal-ridgewatch-fieldwork-rim-atlas.webp' if fieldwork else 'signal-ridgewatch-rim-atlas.webp'),quality=92,method=6)
# Validate same chart-selection rules as runtime. All seven samples in every
# rejected face must map to core mineral opacity, including boundaries.
weights=np.array([[1/3,1/3,1/3],[.65,.175,.175],[.175,.65,.175],[.175,.175,.65],[.45,.45,.10],[.45,.10,.45],[.10,.45,.45]])
minimum=1.;uncovered=0;per=[]
for tri in bad:
 xy=weights@tri;selected=0
 for j in [3,2,1]:
  xa,xb,za,zb,xmn,xmx,zmn,zmx=charts[j];mnz=-4.55 if j==1 else zmn;mxz=-4.12 if j==2 else zmx
  if np.all((tri[:,0]>=xmn)&(tri[:,0]<=xmx)&(tri[:,2]>=mnz)&(tri[:,2]<=mxz)):selected=j;break
 xa,xb,za,zb,xmn,xmx,zmn,zmx=charts[selected];X=np.clip(xy[:,0],xmn,xmx);Z=np.clip(xy[:,2],zmn,zmx);o=ndimage.map_coordinates(opacity,[(Z-z0)*ppm,(X-x0)*ppm],order=1,mode='nearest');minimum=min(minimum,float(o.min()));uncovered+=sum(o<.95);per.append(selected)
print({'invalid_faces':len(bad),'sampled':len(bad)*7,'min_opacity':minimum,'uncovered':int(uncovered),'charts':np.bincount(per).tolist(),'decoded_dimensions':[2048,1536]})
if uncovered:raise RuntimeError('Invalid exposed rock not fully opaque in actual selected charts')
Image.fromarray(np.uint8(opacity*255)).resize((752,1164)).save('/tmp/wren-ridgewatch-rim-mask.png')
