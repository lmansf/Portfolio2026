"""Original one-sample terrain atlas for Listening Nautilus.
Top macro UV is actual world XZ; material boundaries follow the physical routes.
Native terrain and original model silhouettes cast directional/contact bake.
Side tile is a restrained, periodic mineral pigment for physically folded strata.
No external imagery, shader derivatives, runtime lights or per-rock textures.
"""
import math,json,sys
from pathlib import Path
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world'
# Load exact selected generated physical mesh and current original station mesh
# silhouettes. The offline renderer's scene() returns actual archive/beacon/
# Shipwright geometry and simplified workyard/query/relay masses.
p=ROOT/'scripts/render-nautilus-geology.py'
ns={'__file__':str(p)};exec(p.read_text().split("im=Image.new('RGB',(1920,1080)",1)[0],ns)
P,C=ns['scene']('nautilus')
r=json.load(open('/tmp/wren-signal-morphology-report.json'))['nautilus'];l=r['layout']
mesh=np.load('/tmp/wren-signal-nautilus.npz');terrain=mesh['vertices'][mesh['faces']];nt=r['topTriangles']
X0,X1=-9.,9.6;Z0,Z1=-15.,9.4;NW,NH=744,1008
X,Z=np.meshgrid(np.linspace(X0,X1,NW),np.linspace(Z0,Z1,NH));shape=X.shape
ground=np.full(shape,-99.,np.float32);topn=terrain[:nt]
sx=(NW-1)/(X1-X0);sz=(NH-1)/(Z1-Z0)
def raster(P,out):
 for v in P:
  x=(v[:,0]-X0)*sx;z=(v[:,2]-Z0)*sz;yy=v[:,1];a0=max(0,int(np.floor(x.min())));a1=min(NW,int(np.ceil(x.max()))+1);b0=max(0,int(np.floor(z.min())));b1=min(NH,int(np.ceil(z.max()))+1)
  if a1<=a0 or b1<=b0:continue
  det=(z[1]-z[2])*(x[0]-x[2])+(x[2]-x[1])*(z[0]-z[2])
  if abs(det)<1e-9:continue
  xx,zz=np.meshgrid(np.arange(a0,a1),np.arange(b0,b1));a=((z[1]-z[2])*(xx-x[2])+(x[2]-x[1])*(zz-z[2]))/det;b=((z[2]-z[0])*(xx-x[2])+(x[0]-x[2])*(zz-z[2]))/det;c=1-a-b;mask=(a>=-1e-6)&(b>=-1e-6)&(c>=-1e-6)
  q=out[b0:b1,a0:a1];h=a*yy[0]+b*yy[1]+c*yy[2];q[mask]=np.maximum(q[mask],h[mask])
raster(topn,ground);occluder=ground.copy();raster(P[len(terrain):],occluder)
land=ground>-50
# Fill only short edge gaps for texture derivatives; UV never creates support.
nearind=ndimage.distance_transform_edt(~land,return_distances=False,return_indices=True)
H=ground[tuple(nearind)]
rng=np.random.default_rng(840121)
def wave(wavelength,seed):
 q=np.random.default_rng(seed).random((max(3,round((Z1-Z0)/wavelength)+2),max(3,round((X1-X0)/wavelength)+2)))
 return ndimage.zoom(q,(NH/q.shape[0],NW/q.shape[1]),order=3)[:NH,:NW]
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def seg(a,b):
 dx=b[0]-a[0];dz=b[1]-a[1];u=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(dx*dx+dz*dz or 1),0,1);return np.hypot(X-a[0]-u*dx,Z-a[1]-u*dz)
dist=np.full(shape,99.);main=np.full(shape,99.)
for route in l['villageRoutes']:
 for a,b in zip(route['p'],route['p'][1:]):
  d=seg(a,b);dist=np.minimum(dist,d)
  if route['id']=='story-spiral':main=np.minimum(main,d)
# Natural pigment is entirely original: subtle large moss/gravel patches,
# not high-frequency noise. Road fits actual sampled centreline and shoulder.
macro=wave(1.8,11);small=wave(.24,12);fine=rng.random(shape)
slope=np.hypot(*np.gradient(H,Z[1,0]-Z[0,0],X[0,1]-X[0,0]))
green=np.array([78.,118.,98.]);sage=np.array([116.,145.,111.]);stone=np.array([132.,145.,132.])
grass=green[None,None,:]*(1-macro[:,:,None])+sage[None,None,:]*macro[:,:,None]
weather=smooth(.12,.55,slope);grass=grass*(1-weather[:,:,None])+stone*weather[:,:,None]
# Sharply bounded small mineral/moss pockets at natural ground—purposeful
# material contrast rather than broad blurred noise or repeated bricks.
moss=wave(.75,143);fiss=smooth(.62,.73,moss)*(1-weather);grass=grass*(1-.24*fiss[:,:,None])+np.array([67.,99.,76.])*.24*fiss[:,:,None]
grass*=1+((small-.5)*.065+(fine-.5)*.026)[:,:,None]
# Actual underground/sky terrain silhouette remains physical; this is pigment.
# Small irregular pavers are world-scaled, with quiet chipped edges and a
# mineral aggregate scatter. No giant projected blocks or repeated color slabs.
gx=np.arange(X0-.4,X1+.5,.36);gz=np.arange(Z0-.4,Z1+.5,.33);a,b=np.meshgrid(gx,gz);points=np.stack([a.ravel(),b.ravel()],1);points+=rng.uniform(-.085,.085,points.shape)
dists,ix=cKDTree(points).query(np.stack([X.ravel(),Z.ravel()],1),k=2);d0=dists[:,0].reshape(shape);d1=dists[:,1].reshape(shape);cell=ix[:,0].reshape(shape)
seam=1-smooth(.008,.025,d1-d0);cellshade=rng.uniform(-.09,.09,len(points))[cell];aggregate=(small-.5)*.10+(fine-.5)*.035
lower=np.array([183.,166.,133.]);upper=np.array([175.,181.,163.]);beacon=np.array([202.,181.,140.])
up=smooth(.36,1.25,H);warm=smooth(1.35,2.20,H)
road=lower*(1-up[:,:,None])+upper*up[:,:,None];road=road*(1-warm[:,:,None])+beacon*warm[:,:,None]
road*=1+((macro-.5)*.10+cellshade*.14+aggregate-seam*.035)[:,:,None]
# Fine distinct court material zones rather than a second arbitrary taxonomy:
# low receiving/working court, cooling archive, sunward keeper's porch.
court=np.zeros(shape)
for st in l['villageStations']:
 x,z,h=st['pos'];rr=np.hypot(X-x,Z-z);court=np.maximum(court,1-smooth(.77*st['scale'],1.47*st['scale'],rr))
for p in [l['villageRobot'],[0,0,.15]]:
 rr=np.hypot(X-p[0],Z-p[1]);court=np.maximum(court,1-smooth(.75,1.55,rr))
# The trail reads as worn mineral gravel; smaller fitted pavers only around
# actual station courtyards, not an identical tile pattern all the way up.
courtCraft=np.clip(court,0,1)
road*=1+((courtCraft*(cellshade*.39-seam*.08)) + smooth(.56,.73,macro)*(.19*cellshade-.045*seam))[:,:,None]
path=1-smooth(.72,.92,dist+(macro-.5)*.05)
blend=np.maximum(path,court*.76)
top=grass*(1-blend[:,:,None])+road*blend[:,:,None]
# Actual terrain orientation, soft shadows from real geometry height raster.
# Cast a fixed dusk key across the land; warm surface/cool shade, no live lights.
# Do not shadow sky gaps as terrain. One diffuse RGB sample at runtime.
gy,gxnp=np.gradient(H,Z[1,0]-Z[0,0],X[0,1]-X[0,0]);normx=-gxnp;normz=-gy;normy=np.ones_like(H);normlen=np.sqrt(normx**2+normy**2+normz**2)
L=np.array([-.58,.72,.38]);L=L/np.linalg.norm(L);lam=(normx*L[0]+normy*L[1]+normz*L[2])/normlen;lam=np.clip(lam,0,1)
row,col=np.indices(shape);shadow=np.zeros(shape,np.float32)
for angle in [-.13,0,.13]:
 dx,dz=-.58,.38;dx,dz=dx*math.cos(angle)-dz*math.sin(angle),dx*math.sin(angle)+dz*math.cos(angle);N=math.hypot(dx,dz);dx/=N;dz/=N
 covered=np.zeros(shape,dtype=bool)
 for travel in [.30,.55,.85,1.2,1.65,2.25,3.1,4.2,5.5]:
  sample=ndimage.map_coordinates(occluder,[row+dz*travel*sz,col+dx*travel*sx],order=1,mode='constant',cval=-99.)
  covered|=(sample>H+.96*travel+.065)
 shadow+=covered.astype(np.float32)/3
shadow=ndimage.gaussian_filter(shadow,1.5)
# genuine model-contact footprint; shallow small radius and restrained shadow
foot=(occluder-ground>.08)&land
contact=np.exp(-ndimage.distance_transform_edt(~foot)*.13)*.12
shade=.84+.17*lam-contact
top*=shade[:,:,None]*(1-shadow[:,:,None]*np.array([.18,.14,.10]))
top+=np.array([4.,2.,-2.])[None,None,:]*lam[:,:,None]
# Extend pigments just outside actual roof edge to protect mip seams.
# Pigment outside the real footprint is just safe mip padding, not a
# false terrain chart. Extrapolate actual edge texels rather than ray streaks.
top=np.clip(top,0,255).astype(np.uint8);outside=~land;top[outside]=top[tuple(nearind[:,outside])]
atlas=np.zeros((1024,1024,3),np.uint8);atlas[:]=[123,140,125];atlas[8:1016,8:752]=top
atlas[:8,8:752]=top[:1];atlas[1016:,8:752]=top[-1:];atlas[:,0:8]=atlas[:,8:9];atlas[:,752:760]=atlas[:,751:752]
# Original periodic side mineral pigment. A two-by-two repeat allows each
# native rock triangle to choose a continuous short chart across tile seams.
n=112;q=np.random.default_rng(991).random((n,n));blur=ndimage.gaussian_filter(q,3,mode='wrap');broad=ndimage.gaussian_filter(q,11,mode='wrap');variance=np.std(blur)
field=(blur-blur.mean())/max(variance,.01);large=(broad-broad.mean())/max(np.std(broad),.01)
yy,xx=np.indices((n,n));line=np.abs(np.sin(2*np.pi*(yy/n*3+xx/n+blur*1.8)));vein=(1-smooth(.012,.11,line))*(.30+.70*q)
v=np.clip(232+field*6+large*4+(q-.5)*4-vein*17,192,252).astype(np.uint8)
tile=np.repeat(v[:,:,None],3,2);patch=np.tile(tile,(2,2,1));atlas[8:232,776:1000]=patch
atlas[0:8,776:1000]=patch[-8:];atlas[232:240,776:1000]=patch[:8];atlas[8:232,768:776]=patch[:,-8:];atlas[8:232,1000:1008]=patch[:,:8]
Image.fromarray(atlas).save(W/'nautilus-surface-atlas.webp',quality=86,method=6)
Image.fromarray(top).save('/tmp/wren-nautilus-art-top-pigment.png')
print('atlas', (W/'nautilus-surface-atlas.webp').stat().st_size,'bytes, ground texels',int(land.sum()),'shadowed texels',int(((shadow>.12)&land).sum()),'static footprint texels',int(foot.sum()),'actual terrain tris',len(terrain),'scene triangles',len(P))
