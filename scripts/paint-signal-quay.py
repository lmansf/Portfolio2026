"""Original high-density local Signal Quay material chart.
One packed opaque texture, exact world-space floor masks and native original
terrain support. Craft at real walking scale; no external textures.
"""
from pathlib import Path
import json,math,numpy as np
from PIL import Image
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
atlas=np.array(Image.open(W/'nautilus-surface-atlas.webp').convert('RGB'))
# Exact authored lower footprint; overlap fade to existing macro art retains
# normal upper trail. Local chart gives ~65-80 pixels per world unit.
X0,X1=-7.8,7.5;Z0,Z1=-4.7,8.4;N=1008
X,Z=np.meshgrid(np.linspace(X0,X1,N),np.linspace(Z0,Z1,N))
px=8+744*(X+9)/18.6;py=8+1008*(Z+15)/24.4
base=np.stack([ndimage.map_coordinates(atlas[:,:,i],[py,px],order=1,mode='nearest')for i in range(3)],2).astype(float)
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
# Distinct three material families of a single real harbor settlement:
# local weathered ochre stone, slate-blue carved apron, warm wooden work floor.
sand=courses(.39,.31,.10,[192,172,136],31,.014)
slate=courses(.58,.36,-.20,[132,153,145],43,.015)
wood=courses(.76,.215,-.06,[164,128,91],52,.012,True)
edgec=courses(.45,.22,.10,[113,121,105],60,.013)
regions=[
 ('arrival',rect(2.21,4.67,4.91,6.88,.31),sand),
 ('query',rect(-5.68,1.32,-1.92,4.03,.40),slate),
 ('exchange',[[-2.2,-1.35],[-1.50,-2.30],[1.52,-2.25],[2.10,-1.40],[2.20,1.20],[1.35,2.15],[-1.50,2.15],[-2.20,1.30]],slate),
 ('workyard',[[1.95,3.20],[4.20,3.20],[4.68,2.70],[4.42,1.25],[5.31,.68],[5.42,-1.95],[3.23,-2.30],[2.62,-1.80],[2.38,-.45],[1.95,.30]],wood),
]
l=json.load(open('/tmp/wren-signal-morphology-report.json'))['nautilus']['layout']
near=np.full(X.shape,99.)
for r in l['villageRoutes']:
 for a,b in zip(r['p'],r['p'][1:]):
  if min(a[1],b[1])>=-3.3:near=np.minimum(near,seg(a,b))
# Sharp visual material graph at walking scale; tiny aggregate joins
# and thin masonry border rather than uniformly painted road surfaces.
trail=1-smooth(.61,.67,near)
out=base*(1-trail[:,:,None])+sand*trail[:,:,None]
for name,poly,mat in regions:
 D=sd(poly);inside=1-smooth(-.016,.006,D);border=(1-smooth(.07,.092,D))*(1-inside)
 out=out*(1-border[:,:,None])+edgec*border[:,:,None];out=out*(1-inside[:,:,None])+mat*inside[:,:,None]
# Baked contact/directional shadow on actual model footprints from existing
# macro light. Color is normalized to expected local unshadowed material.
# Preserve actual low court luminance structure, never fake scene lights.
lum=base[:,:,0]*.28+base[:,:,1]*.52+base[:,:,2]*.20
ref=ndimage.maximum_filter(lum,size=29);shade=np.clip(lum/np.maximum(ref,1),.72,1.03)
mod=np.maximum(trail,np.maximum.reduce([1-smooth(-.016,.006,sd(poly)) for _,poly,_ in regions]))
out*=1-mod[:,:,None]*(1-shade[:,:,None])*.85
# Fade the local high-density chart into the exact existing native macro
# around the upper seam, where old normal path is kept.
blend=smooth(-4.55,-3.55,Z)
out=base*(1-blend[:,:,None])+out*blend[:,:,None]
out=np.clip(out,0,255).astype(np.uint8)
A=np.zeros((1024,2048,3),np.uint8);A[:,:1024]=atlas;A[:,1024:]=np.array([126,142,124],np.uint8);A[8:1016,1032:2040]=out
A[:8,1032:2040]=out[:1];A[1016:,1032:2040]=out[-1:];A[:,1024:1032]=A[:,1032:1033];A[:,2040:]=A[:,2039:2040]
Image.fromarray(A).save(W/'signal-quay-atlas.webp',quality=91,method=6)
Image.fromarray(out).save('/tmp/wren-signal-quay-chart.png')
print('quay packed atlas', (W/'signal-quay-atlas.webp').stat().st_size,'bytes; one sample; chart 1008²')
