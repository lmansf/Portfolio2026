"""Native stratified coastal rock: actual manifold boundary/ring geometry,
continuous arc-length/depth texture charts, high-resolution offline relief
bake. Does not alter any physical top vertex, triangle, route or station.
Same original triangle count, same one material/texture allocation.
"""
import json,base64,math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
ROOT=Path(__file__).resolve().parents[1];W=ROOT/'assets/world';D=json.loads((W/'signal-morphology-data.js').read_text().split('export const SIGNAL_MORPHOLOGY_DATA=',1)[1].strip()[:-1])['nautilus-ridgewatch']
dec=lambda k,d:np.frombuffer(base64.b64decode(D[k]),dtype=d)
P=dec('positions','<f4').reshape(-1,3);F=dec('faces','<u2').reshape(-1,3);R=dec('role','u1')
top=(R<=3)|(R==8);NT=int(top.sum());N=int(F[top].max())+1;start=2*NT
assert (len(F)-start)%6==0 and N*2<len(P)
layers={};edge={};faces_by={}
for j in range(start,len(F),6):
 f=F[j:j+6];b,a,aa=f[0];bb=f[1,2];a2=f[2,2];b2=f[3,2]
 A=[int(a),int(aa),int(a2),int(a+N)];B=[int(b),int(bb),int(b2),int(b+N)]
 assert tuple(F[j+4])==(B[2],A[2],A[3]) and tuple(F[j+5])==(B[2],A[3],B[3])
 for v,row in [(int(a),A),(int(b),B)]:
  if v in layers:assert layers[v]==row
  layers[v]=row
 edge[int(a)]=int(b);faces_by[(int(a),int(b))]=j
assert len(edge)==852 and len(layers)==852
loops=[];unvisited=set(edge)
while unvisited:
 origin=min(unvisited);v=origin;L=[]
 while v in unvisited:
  L.append(v);unvisited.remove(v);v=edge[v]
 assert v==origin;loops.append(L)
print('boundary loops',[(len(L),round(sum(np.linalg.norm(P[edge[v]][[0,2]]-P[v][[0,2]]) for v in L),2)) for L in loops])
Q=P.copy()
# Native inner ring geometry sculpt. Existing top and first/intermediate
# ring fixed where exposed shoulder support depends on it. Deep ring receives
# gentle re-entrant bedding under the upper cap, using actual inward taper.
# Never extend the rendered landmass beyond the original top footprint.
for L in loops:
 for i,v in enumerate(L):
  a=P[v];b=P[v+N];p=P[layers[v][2]]
  prev=P[L[(i-1)%len(L)]];nxt=P[L[(i+1)%len(L)]]
  tangent=(nxt-prev)[[0,2]];tl=np.linalg.norm(tangent)
  if tl<1e-6:continue
  inward=np.array([tangent[1],-tangent[0]])/tl
  bt=(b-a)[[0,2]];bn=np.linalg.norm(bt)
  if bn>.08 and np.dot(bt,inward)<0:inward=-inward
  # Focus on actual seaward/lower village and Beacon cliff; reduce effect
  # toward narrow ridge/arch. Only deep surface, not support crest.
  x,z=a[[0,2]];focus=math.exp(-((x+2.8)/5.2)**2-((z+3.5)/7.5)**2)
  dip=.045+.045*(.5+.5*math.sin(x*3.7+z*1.9))*focus
  dip*=min(1,max(0,(a[1]-b[1]-.28)/.5))
  Q[layers[v][2],0]+=inward[0]*dip;Q[layers[v][2],2]+=inward[1]*dip
  Q[layers[v][2],1]+=.026*math.sin(x*1.8+z*.95)*focus
# Exact sampled support-sensitive shoulders from full native audit.
GUARDS=np.array([[1.32, -11.31], [1.285, -11.275], [1.25, -11.24], [1.285, -11.24], [1.25, -11.205], [1.705, -11.205], [1.74, -11.205], [0.725, -11.03], [0.69, -10.995], [-2.005, -1.755], [-1.97, -1.72], [-1.97, -1.685], [-1.97, -1.65], [-2.04, -1.615], [-2.005, -1.615], [-1.97, -1.615], [-1.935, -1.615], [-2.075, -1.58], [-2.04, -1.58], [-2.005, -1.58], [-2.11, -1.545], [-2.075, -1.545], [-2.04, -1.545], [-2.11, -1.51], [-2.075, -1.51], [-2.11, -1.475], [-2.075, -1.475], [-2.04, -1.475], [-2.11, -1.44], [-2.075, -1.44], [-2.04, -1.44], [-2.075, -1.405], [-2.04, -1.405], [-2.075, -1.37], [-2.04, -1.37], [-2.075, -1.335], [-2.04, -1.335], [-2.075, -1.3], [-2.04, -1.3], [-2.075, -1.265], [-2.04, -1.265], [-2.075, -1.23], [-2.215, -1.195], [-2.18, -1.195], [-2.145, -1.195], [-2.11, -1.195]])
for v in layers:
 idx=layers[v][2];xz=P[idx][[0,2]];topxz=P[v][[0,2]]
 if np.min(np.linalg.norm(GUARDS-xz,axis=1))<.55 or np.min(np.linalg.norm(GUARDS-topxz,axis=1))<.55:Q[idx]=P[idx]
# Narrow original boundary slivers require conservative local backtracking.
# Never flip a native triangle or perturb unchanged top/support vertices.
oldN=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
for attempt in range(14):
 nn=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]])
 bad=np.where(((nn*oldN).sum(1)<=0)|(np.linalg.norm(nn,axis=1)<1e-9))[0]
 if not len(bad):break
 vids=np.unique(F[bad]);vids=vids[vids>=2*N];Q[vids]=P[vids]+(Q[vids]-P[vids])*.46
else:
 Q[vids]=P[vids]
assert np.array_equal(Q[:2*N],P[:2*N])
# Continuous native chart: group physically connected boundary edges into
# ~3.2u spans. Each group consumes a single seamless horizontally periodic
# depth/arc tile. Group endpoints sample identical duplicated texels, so
# edge UV boundaries cannot create old triangle-local projected tears.
UV=np.zeros((len(F)-start,3,2),dtype='<f4');groups=[]
for L in loops:
 lengths=np.array([np.linalg.norm(P[edge[v]]-P[v]) for v in L]);ends=[];cum=0;first=0
 for i,l in enumerate(lengths):
  cum+=l
  if cum>=3.20 and len(L)-i>5:
   ends.append((first,i+1));first=i+1;cum=0
 if first<len(L):
  if ends and cum<1.25:ends[-1]=(ends[-1][0],len(L))
  else:ends.append((first,len(L)))
 for aa,bb in ends:
  vs=L[aa:bb];length=float(sum(lengths[aa:bb]));arc=0;groups.append(length)
  for i,v in enumerate(vs):
   w=edge[v];nxt=arc+float(lengths[aa+i]);j=faces_by[(v,w)]
   depth={}
   for k,vertex,u in [(v,layers[v],arc/length),(w,layers[w],nxt/length)]:
    topy=float(Q[k,1]);bottom=float(Q[k+N,1]);delta=max(1e-5,topy-bottom)
    for idx in vertex:depth[idx]=(np.clip((4.15-float(Q[idx,1]))/6.85,0,1),u)
   for h in range(6):
    for k,idx in enumerate(F[j+h]):
     dep,arcx=depth[int(idx)]
     # Continuous absolute world-height geology on long vertical chart,
     # periodic connected boundary arc on horizontal width. No normalization
     # to jagged local top/bottom, thus a stratum cannot follow the rim.
     UV[j-start+h,k]=[(776+223*arcx)/2048,1-(256+735*dep)/1536]
   arc=nxt
# Atlas high-resolution offline mineral relief/contact. Periodic arc noise.
# Pale salt-stained stone near top, darker shale deeper. Fine curved strata,
# fracture grain and weathered edges read from the actual physical profile.
rng=np.random.default_rng(51623);h,w=1472,448;A,Dp=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def nz(s):z=gaussian_filter(rng.normal(size=(h,w)),s,mode=('reflect','wrap'));return z/max(z.std(),1e-5)
bend=.0045*np.sin(A*math.tau)+.0024*np.sin(A*math.tau*3+.4)+.0010*np.sin(A*math.tau*7)
d=Dp+bend
# Real geological strata, varied thickness, not mortar patterns. Subtle
# warm chert/ochre fault lines between cool slate and limestone.
knots=np.array([0,.085,.16,.24,.30,.36,.43,.49,.55,.61,.67,.73,.80,.86,.92,1.05]);cols=np.array([[108,118,116],[105,115,113],[114,118,109],[96,108,110],[111,117,111],[108,113,108],[97,109,113],[112,115,106],[100,111,114],[112,116,107],[96,106,108],[108,112,104],[91,103,106],[102,108,102],[87,99,103],[76,89,93]],float)
C=np.stack([np.interp(d,knots,cols[:,k]) for k in range(3)],-1)
# Thin resistant bed edges with mineral fracture shading. Strongest lines
# are integrated with actual physical ring depths .22 and .58.
seam=np.zeros_like(d);raised=np.zeros_like(d)
for y,a in [(.085,.10),(.16,.13),(.24,.14),(.30,.09),(.36,.07),(.43,.14),(.49,.10),(.55,.12),(.61,.08),(.67,.12),(.73,.10),(.80,.12),(.86,.08),(.92,.10)]:
 seam=np.maximum(seam,a*np.exp(-((d-y)/.0038)**2));raised=np.maximum(raised,a*np.exp(-((d-y+.006)/.006)**2))
# Vertical irregular discontinuities interrupted by beds, not repeated slabs.
fract=np.sin(A*math.tau*12+.55*np.sin(Dp*13)+.20*np.sin(A*math.tau*6));fract=(1-smooth(.02,.11,np.abs(fract)))*(0.5+.5*np.sin(Dp*19+A*math.tau*3)**2)
broad=nz(23);grain=nz(2.3);weather=nz(7);micro=nz(.9)
height=raised-seam*.85-fract*.045+weather*.025+grain*.015
dy,dx=np.gradient(height);normal=np.stack([-dx,-dy,np.ones_like(height)],-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True);light=np.array([-.55,-.35,.76]);direction=1+.45*((normal@light)-.76)
value=1+raised*.46-seam*.69-fract*.065+broad*.044+weather*.032+grain*.018+micro*.008
# Vegetated soil cap transitional band, mineral exposed rock below.
cap=np.zeros_like(Dp)
C*=value[:,:,None]*direction[:,:,None]
# End rows duplicated for identical seam sampling; padding repeated. Atlas
# texel density ~230px/u along arc, 224px per full cliff depth.
C[:,0]=C[:,-1]=(C[:,0].astype(float)+C[:,-1])/2
tile=Image.fromarray(np.clip(C,0,255).astype(np.uint8)).resize((224,736),Image.Resampling.LANCZOS)
source=Image.open(W/'signal-ridgewatch-emberstone-rim-atlas.webp').convert('RGB');B=np.array(source);tex=np.array(tile)
# Actual native plant-root ambient contact on supported pockets. Paint
# only near recorded root placements; no green pigment on rejected rock.
env=json.loads(Path('/tmp/wren-coastline-environment.json').read_text())['meta']
sites=[q for q in env['sites'] if len(q)>3 and q[3].startswith('coastline')]
for xa,xb,za,zb,xmn,xmx,zmn,zmx in [(8,752,8,1016,-9.,9.6,-15.,9.4),(1032,2040,8,1016,-7.8,7.5,-4.7,8.4),(8,1016,1032,1528,-7.8,7.6,-12.6,-3.85),(1032,2040,1032,1528,-.8,8.8,-19.5,-10.4)]:
 X,Z=np.meshgrid(np.linspace(xmn,xmx,xb-xa),np.linspace(zmn,zmx,zb-za));dark=np.zeros(X.shape);grain=np.zeros(X.shape)
 for x,z,y,kind in sites:
  d=np.hypot((X-x-.035)*1.05,(Z-z-.04)*.92);dark=np.maximum(dark,.21*(1-smooth(.09,.36,d)));grain=np.maximum(grain,.035*(1-smooth(.10,.28,d)))
 C0=B[za:zb,xa:xb].astype(float);n=.55*np.sin(X*67+Z*56)+.45*np.sin(X*91-Z*88);B[za:zb,xa:xb]=np.clip(C0*(1-dark[:,:,None]+grain[:,:,None]*n[:,:,None]),0,255).astype(np.uint8)
 B[za-8:za,xa:xb]=B[za:za+1,xa:xb];B[zb:zb+8,xa:xb]=B[zb-1:zb,xa:xb];B[za-8:zb+8,xa-8:xa]=B[za-8:zb+8,xa:xa+1];B[za-8:zb+8,xb:xb+8]=B[za-8:zb+8,xb-1:xb]
B[256:992,776:1000]=tex
# Exact repeated seams along long axis; short depth padded by clamp.
B[248:256,776:1000]=tex[0:1];B[992:1000,776:1000]=tex[-1:];B[248:1000,768:776]=B[248:1000,992:1000];B[248:1000,1000:1008]=B[248:1000,776:784]
Image.fromarray(B).save(W/'signal-ridgewatch-coastline-rim-atlas.webp',quality=92,method=6)
enc=lambda a:base64.b64encode(a.tobytes()).decode()
# Only changed intermediate positions shipped, no duplicate full terrain data.
data={'sideStart':start,'vertexStart':N*2,'positions':enc(Q[N*2:].astype('<f4')),'uv':enc(UV.astype('<f4'))}
(W/'signal-coastline-art-data.js').write_text('// Generated native boundary rock chart; no top support mutation.\nexport const COASTLINE_ART_DATA='+json.dumps(data,separators=(',',':'))+';\n')
np.savez_compressed('/tmp/wren-coastline-native.npz',P=Q,F=F,R=R,UV=UV,sideStart=start)
z=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]);old=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
assert (np.linalg.norm(z,axis=1)>1e-9).all()
flips=int(((z*old).sum(1)<0).sum());print({'triangles':len(F),'top_bit_identical':bool(np.array_equal(Q[:N],P[:N])),'edges':len(layers),'world_height_range':[-2.7,4.15],'chart_groups':len(groups),'group_lengths':[round(min(groups),2),round(max(groups),2)],'changed_deep_ring_vertices':int(np.any(Q!=P,axis=1).sum()),'flips':flips,'atlas':[2048,1536]})
if flips:raise RuntimeError('Side deformation flipped native triangles')
