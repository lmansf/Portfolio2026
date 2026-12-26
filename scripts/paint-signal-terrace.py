"""Original high-density local Signal Quay material chart.
One packed opaque texture, exact world-space floor masks and native original
terrain support. Craft at real walking scale; no external textures.
"""
from pathlib import Path
import os,json,math,numpy as np
from PIL import Image
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
atlas=np.array(Image.open(W/'nautilus-surface-atlas.webp').convert('RGB'))
# Exact authored lower footprint; overlap fade to existing macro art retains
# normal upper trail. Local chart gives ~65-80 pixels per world unit.
X0,X1=-7.8,7.6;Z0,Z1=-12.6,-3.85;N=1008
X,Z=np.meshgrid(np.linspace(X0,X1,N),np.linspace(Z0,Z1,496))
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
# Upper room: quieter slate-gray mineral ascent, warm hand-cut Academy
# courtyard, muted beacon ochre. Narrow path and physically distinct edges.
pathmat=courses(.30,.38,.17,[155,154,134],31,.011)
academy=courses(.42,.33,-.08,[167,151,124],43,.012)
beacon=courses(.40,.30,.18,[184,153,111],52,.013)
overlook=courses(.31,.28,.38,[142,151,137],66,.012)
edgec=courses(.35,.19,.10,[96,112,100],60,.011)
regions=[
 ('academy',rect(-.12,-10.57,3.26,-6.47,.55),academy),
 ('vista',[[3.40,-5.47],[4.40,-5.51],[4.96,-5.08],[4.71,-4.38],[3.48,-4.31],[3.15,-4.82]],overlook),
 ('overlook',[[1.98,-5.47],[2.27,-5.75],[2.95,-5.63],[3.36,-5.35],[3.46,-4.91],[3.12,-4.59],[2.36,-4.72],[1.98,-4.96]],overlook),
 ('beacon',[[-5.50,-5.78],[-4.66,-5.99],[-3.78,-5.73],[-3.06,-5.93],[-1.76,-5.44],[-1.42,-4.62],[-1.66,-3.84],[-3.44,-3.78],[-4.66,-3.85],[-5.50,-4.41]],beacon),
]
panorama=os.getenv('PANORAMA')=='1'
l=json.load(open('/tmp/wren-signal-morphology-report.json'))['nautilus-panorama' if panorama else 'nautilus']['layout']
if panorama:
 regions.append(('panorama',[[3.57,-8.45],[3.92,-9.60],[4.55,-9.96],[5.37,-9.92],[5.85,-9.41],[5.81,-8.49],[5.35,-7.94],[4.66,-7.83],[4.06,-8.05]],overlook))
near=np.full(X.shape,99.)
for r in l['villageRoutes']:
 for a,b in zip(r['p'],r['p'][1:]):
  if min(a[1],b[1])<=-3.8:near=np.minimum(near,seg(a,b))
for a,b in zip([[4.4,-5.5],[4.66,-5.03]],[[4.66,-5.03],[3.90,-4.80]]):near=np.minimum(near,seg(a,b))
trail=1-smooth(.54,.63,near);edge=(1-smooth(.68,.76,near))*(1-trail)
out=base*(1-edge[:,:,None])+edgec*edge[:,:,None];out=out*(1-trail[:,:,None])+pathmat*trail[:,:,None]
# Distinct dark green planted margins, preserve actual path and dock support.
for cx,cz,rx,rz in [(5.42,-4.1,.5,.7),(4.97,-7.4,.78,.65),(3.65,-10.0,.7,.58),(-.27,-10.70,.85,.57),(-2.85,-9.8,.7,.55),(-5.25,-5.9,.55,.58)]:
 d=np.hypot((X-cx)/rx,(Z-cz)/rz);m=(1-smooth(.55,1,d))*(1-trail);dark=np.array([89,110,85])*(1+(fine-.5)[:,:,None]*.13);out=out*(1-m[:,:,None])+dark*m[:,:,None]
for name,poly,mat in regions:
 D=sd(poly);inside=1-smooth(-.012,.009,D);border=(1-smooth(.075,.096,D))*(1-inside)
 out=out*(1-border[:,:,None])+edgec*border[:,:,None];out=out*(1-inside[:,:,None])+mat*inside[:,:,None]
lum=base[:,:,0]*.28+base[:,:,1]*.52+base[:,:,2]*.20;ref=ndimage.maximum_filter(lum,size=19);shade=np.clip(lum/np.maximum(ref,1),.69,1.03)
mod=np.maximum(trail,np.maximum.reduce([1-smooth(-.016,.006,sd(poly)) for _,poly,_ in regions]))
out*=1-mod[:,:,None]*(1-shade[:,:,None])*.70
# Mask chart boundary with original macro; upper/lower overlap returns to
# the source atlas in the seam, never changes native support triangles.
blend=(1-smooth(-4.8,-4.0,Z))*smooth(-12.6,-12.2,Z)*smooth(-7.8,-7.35,X)*(1-smooth(7.15,7.6,X));out=base*(1-blend[:,:,None])+out*blend[:,:,None]
out=np.clip(out,0,255).astype(np.uint8)
A=np.zeros((1536,2048,3),np.uint8);A[:1024]=np.array(Image.open(W/'signal-quay-atlas.webp').convert('RGB'));A[1024:]=np.array([100,119,108],np.uint8);A[1032:1528,8:1016]=out
A[1024:1032,8:1016]=out[:1];A[1528:,8:1016]=out[-1:];A[1024:,:8]=A[1024:,8:9];A[1024:,1016:1024]=A[1024:,1015:1016]
Image.fromarray(A).save(W/('signal-panorama-atlas.webp' if panorama else 'signal-terrace-atlas.webp'),quality=92,method=6)
Image.fromarray(out).save('/tmp/wren-signal-terrace-chart.png')
print('terrace packed atlas', (W/('signal-panorama-atlas.webp' if panorama else 'signal-terrace-atlas.webp')).stat().st_size,'bytes; one sample; upper chart 1008×496')
