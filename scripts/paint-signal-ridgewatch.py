"""Original high-density local Signal Quay material chart.
One packed opaque texture, exact world-space floor masks and native original
terrain support. Craft at real walking scale; no external textures.
"""
from pathlib import Path
import os,json,math,numpy as np
from PIL import Image
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
atlas=np.array(Image.open(W/'signal-panorama-atlas.webp').convert('RGB'))
# Exact authored lower footprint; overlap fade to existing macro art retains
# normal upper trail. Local chart gives ~65-80 pixels per world unit.
X0,X1=-.8,8.8;Z0,Z1=-19.5,-10.4;N=1008
X,Z=np.meshgrid(np.linspace(X0,X1,N),np.linspace(Z0,Z1,496))
px=8+1008*(X+7.8)/15.4;py=1032+496*(Z+12.6)/8.75
old=np.stack([ndimage.map_coordinates(atlas[:,:,i],[np.clip(py,1032,1527),np.clip(px,8,1015)],order=1,mode='nearest')for i in range(3)],2).astype(float)
R=np.random.default_rng(50331);fine=R.random(X.shape)
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def sd(poly):
 inside=np.zeros(X.shape,bool);d=np.full(X.shape,99.)
 for a,b in zip(poly,poly[1:]+poly[:1]):
  dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz),0,1);d=np.minimum(d,np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz))
  if abs(dz)>1e-9:inside^=((a[1]>Z)!=(b[1]>Z))&(X<dx*(Z-a[1])/dz+a[0])
 return np.where(inside,-d,d)
def rect(x0,z0,x1,z1,c):return [[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]]
def seg(a,b):
 dx=b[0]-a[0];dz=b[1]-a[1];t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1);return np.hypot(X-a[0]-t*dx,Z-a[1]-t*dz)
def hash2(i,j,seed):return np.mod(np.sin(i*127.1+j*311.7+seed*73.2)*43758.5453,1)
def courses(w,d,angle,base,seed,seam=.015,plank=False):
 c,s=math.cos(angle),math.sin(angle);u=X*c+Z*s;v=-X*s+Z*c;j=np.floor(v/d);row=hash2(j,np.zeros_like(j),seed);offset=np.where((j.astype(int)%2)==0,.0,w*.50)+(row-.5)*w*.13
 a=(u+offset)/w;i=np.floor(a);fu=(a-i)*w;fv=v-j*d
 edge=np.minimum(np.minimum(fu,w-fu),np.minimum(fv,d-fv));m=1-smooth(seam*.54,seam*1.20,edge);bevel=smooth(seam,3*seam,edge)
 value=(hash2(i,j,seed)-.5)*.13 +(fine-.5)*.025
 # Actual world-scale tactile worked edges, a small directional bevel on
 # each course and restrained grain, not a map of enormous bricks.
 key=(1-smooth(seam,3*seam,fu))*.060+(1-smooth(seam,3*seam,fv))*.075
 if plank:
  grain=.026*np.sin(u*49+np.sin(v*8)*1.6)+.010*np.sin(u*18+v*4);value+=grain
 col=np.broadcast_to(np.array(base,dtype=float),X.shape+(3,)).copy()
 col*=1+(value+key-.14*m-.035*(1-bevel))[:,:,None]
 return col
# New high geological shelf: weathered coastal stone and sparse rooted
# grass, crisp small scale quarry-set paving, not broad asphalt/giant bricks.
# Keep old atlas exact; the previously unused lower-right chart is filled.
low=np.sin(X*1.7+Z*.9)+.63*np.sin(Z*4.1-X*1.5)+.25*np.cos(X*8.1+Z*2.2)
base=np.broadcast_to(np.array([96,119,94],dtype=float),X.shape+(3,)).copy();base*=1+(.030*low+(fine-.5)*.05)[:,:,None]
pathmat=courses(.27,.22,-.12,[149,151,132],75,.011)
edgec=courses(.36,.19,-.12,[94,110,101],80,.011)
crest=courses(.36,.28,.39,[164,155,128],85,.011)
l=json.load(open('/tmp/wren-signal-morphology-report.json'))['nautilus-ridgewatch']['layout'];p=next(r['p'] for r in l['villageRoutes'] if r['id']=='watchers-ridge');near=np.full(X.shape,99.)
for a,b in zip(p,p[1:]):near=np.minimum(near,seg(a,b))
trail=1-smooth(.52,.60,near);edge=(1-smooth(.64,.73,near))*(1-trail)
out=base*(1-edge[:,:,None])+edgec*edge[:,:,None];out=out*(1-trail[:,:,None])+pathmat*trail[:,:,None]
# Actual level high viewing court, warm hand-cut stone fan. Purposeful quiet
# stone threshold at the end of the graded ascent, no token extra signage.
D=sd([[.73,-13.98],[.93,-14.46],[1.72,-14.68],[2.54,-14.43],[2.98,-13.83],[2.66,-12.96],[1.85,-12.54],[1.15,-12.87],[.76,-13.34]])
inside=1-smooth(-.012,.010,D);border=(1-smooth(.065,.085,D))*(1-inside);out=out*(1-border[:,:,None])+edgec*border[:,:,None];out=out*(1-inside[:,:,None])+crest*inside[:,:,None]
# Old upper chart preserved where new ridge domain overlaps Academy; only
# route portion in the new eastern reach graduates into native high shelf.
blend=smooth(-12.65,-11.65,Z);nearOld=(1-smooth(.70,1.00,near))*smooth(3.8,5.1,X);blend*=1-nearOld;out=old*blend[:,:,None]+out*(1-blend[:,:,None])
# Hand-cut bearing line at the actual final ascent/crest seam, physically
# aligned with the real Lighthouse and the existing fitted viewing optic.
# Restrained oxidized brass inlaid into stone, not a glowing UI route.
a=np.array([2.28,-14.35]);b=np.array([1.82,-13.45]);dv=b-a;Ln=float(np.linalg.norm(dv));u=dv/Ln;n=np.array([-u[1],u[0]]);along=(X-a[0])*u[0]+(Z-a[1])*u[1];side=np.abs((X-a[0])*n[0]+(Z-a[1])*n[1]);
mark=(1-smooth(.016,.026,side))*smooth(0,.06,along)*(1-smooth(Ln-.06,Ln,along));
for t in [.22,.48,.72]:mark=np.maximum(mark,(1-smooth(.010,.019,np.abs(along-Ln*t)))*(1-smooth(.08,.10,side)))
out=out*(1-mark[:,:,None])+np.array([152,128,82])*mark[:,:,None]
out=np.clip(out,0,255).astype(np.uint8);A=atlas.copy();A[1032:1528,1032:2040]=out;A[1024:1032,1032:2040]=out[:1];A[1528:,1032:2040]=out[-1:];A[1024:,1024:1032]=A[1024:,1032:1033];A[1024:,2040:]=A[1024:,2039:2040];Image.fromarray(A).save(W/'signal-ridgewatch-atlas.webp',quality=92,method=6);Image.fromarray(out).save('/tmp/wren-ridgewatch-chart.png');print('ridge packed atlas', (W/'signal-ridgewatch-atlas.webp').stat().st_size,'bytes; same 2048×1536 allocation, one sample')
