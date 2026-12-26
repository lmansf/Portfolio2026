import json,pathlib, numpy as np,math
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,binary_fill_holes,label
root=pathlib.Path(__file__).resolve().parents[1];tmp=pathlib.Path('/tmp/wren-data-expansion-study');P=json.load(open(tmp/'production-plan.json'));ref=np.load(tmp/'B-native-top.npz')
step=.68;axis=np.arange(-36,37,step);X,Z=np.meshgrid(axis,axis);s=X.shape
q=np.column_stack([X.ravel(),Z.ravel()]);tree=cKDTree(ref['vertices'][:,[0,2]]);dd,ii=tree.query(q);M=dd.reshape(s)<.42;H=ref['vertices'][ii,1].reshape(s).copy()
def line(p):
 d=np.full(s,999.);h=np.zeros(s)
 for a,b in zip(p,p[1:]):
  ax,az,ay=a;bx,bz,by=b;vx,vz=bx-ax,bz-az
  if vx*vx+vz*vz<1e-9:continue
  t=np.clip(((X-ax)*vx+(Z-az)*vz)/(vx*vx+vz*vz),0,1);g=np.hypot(X-ax-t*vx,Z-az-t*vz);m=g<d;d[m]=g[m];h[m]=(ay+t*(by-ay))[m]
 return d,h
# Flatten actual courts and model foundations, excluding original K terrace.
def profile(q):
 x,z,y,rx,rz=q;dd=np.hypot((X-x)/rx,(Z-z)/rz);w=np.clip((1.02-dd)/.36,0,1);H[:]=H*(1-w)+y*w;M[:]|=dd<1
for q in P['designCourts'].values():
 if q[:2]!=[4.55,-5.7]:profile(q)
# actual station footprint unscaled; ground contact held across foundation.
for st in P['stations']:
 if st['id']=='attendance':continue
 q=st['pos'];dd=np.hypot(X-q[0],Z-q[1]);w=np.clip((st['r']+1.6-dd)/.7,0,1);H[:]=H*(1-w)+q[2]*w;M[:]|=dd<st['r']+1.5
for st in P['cityWorld'].values():
 x,z=st['to'];dd=np.hypot(X-x,Z-z);w=np.clip((st['r']+1.4-dd)/.7,0,1);H[:]=H*(1-w)+P['cityLevel']*w;M[:]|=dd<st['r']+1.1
# Shared nearest route height prevents two overlapping road blends diverging.
rd=np.full(s,999.);rh=np.zeros(s)
for r in P['routes']:
 d,h=line(r['p']);m=d<rd;rd[m]=d[m];rh[m]=h[m];M|=d<2.35
w=np.clip((2.6-rd)/.85,0,1);H=H*(1-w)+rh*w
# Water channel physically incised into native bank; deck independently spans it.
cd,ch=line(P['oxbowChannel']);M|=cd<2.35;w=np.clip((1.7-cd)/.6,0,1);H=H*(1-w)+(ch-.15)*w
# Rectangular transition envelope around exact K top boundary. Coarse land
# annulus will be stitched to its true outer loop, not placed above it.
i0=int(np.where(axis<-10.1)[0][-1]);i1=int(np.where(axis>10.1)[0][0]);j0=i0;j1=i1
M[j0-1:j1+2,i0-1:i1+2]=True
# Eliminate small pixel defects but preserve all major Oxbow ravines.
M=gaussian_filter(M.astype(float),.65)>.42;M[j0-1:j1+2,i0-1:i1+2]=True
filled=binary_fill_holes(M);labs,n=label(filled&~M);area=np.bincount(labs.ravel());sm=area*step**2<10;sm[0]=False;M|=sm[labs]
# remove isolated small fragments and force contiguous land mass.
labs,n=label(M);area=np.bincount(labs.ravel());area[0]=0;M=labs==np.argmax(area)
# Grid top vertices only; remove rectangle interior, preserving exact rect boundary.
idx=np.full(s,-1);idx[M]=np.arange(M.sum());v=np.column_stack([X[M],H[M],Z[M]])
a=idx[:-1,:-1];b=idx[:-1,1:];c=idx[1:,:-1];e=idx[1:,1:];valid=~((np.indices(a.shape)[0]>=j0)&(np.indices(a.shape)[0]<j1)&(np.indices(a.shape)[1]>=i0)&(np.indices(a.shape)[1]<i1))
f=np.vstack([np.stack([a,c,e],-1)[valid],np.stack([a,e,b],-1)[valid]]);f=f[(f>=0).all(1)]
used=np.unique(f);new=np.zeros(len(v),dtype=int);new[used]=np.arange(len(used));v=v[used];f=new[f]
# Perturb newly authored grid coordinates imperceptibly to maintain every
# seam boundary edge through constrained polygon triangulation.
v[:,0]+=.0003*np.sin(np.arange(len(v))*1.73);v[:,2]+=.0003*np.cos(np.arange(len(v))*1.81)
rect=[float(axis[i0]),float(axis[i1]),float(axis[j0]),float(axis[j1])]
(tmp/'oxbow-outer.json').write_text(json.dumps({'vertices':v.tolist(),'faces':f.tolist(),'rect':rect},separators=(',',':')))
print('outer',len(v),len(f),'rect',rect,'area',len(f)*step*step/2)
