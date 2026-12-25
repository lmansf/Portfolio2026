"""Original Atlas RagaMuffin sculpt, reference-informed surface-net mesh.
Outputs editable compact positions/indices/paint/skin weights. No photo data.
+X forward; +Y up; +Z left. Physical story coordinates remain unchanged.
"""
import json, math, pathlib, base64
import numpy as np
from scipy.ndimage import map_coordinates
ROOT=pathlib.Path(__file__).resolve().parents[2]
STEP=.0104
lo=np.array([-.231,.003,-.098]);hi=np.array([.184,.286,.098])
axes=[np.arange(lo[i],hi[i]+STEP*.3,STEP) for i in range(3)]
grid=np.stack(np.meshgrid(*axes,indexing='ij'),axis=-1)
def ell(p,c,r):
    q=(p-np.array(c))/np.array(r)
    return (np.sqrt(np.sum(q*q,axis=-1))-1)*min(r)
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1)
    return b*(1-h)+a*h-k*h*(1-h)
def add_shapes(p,shapes):
    result=np.full(p.shape[:-1],1.)
    for c,r,k in shapes:result=smin(result,ell(p,c,r),k)
    return result
def tube(p,points,rads):
    d=np.full(p.shape[:-1],1.)
    for i in range(len(points)-1):
        A=np.array(points[i]);B=np.array(points[i+1]);v=B-A
        t=np.clip(np.sum((p-A)*v,axis=-1)/np.dot(v,v),0,1)
        center=A+t[...,None]*v;radius=rads[i]+t*(rads[i+1]-rads[i])
        d=smin(d,np.sqrt(np.sum((p-center)**2,axis=-1))-radius,.0045)
    return d
# Continuous sculpt, no individual sphere components rendered. Ellipsoidal
# fields are combined/carted into one surface, including paws and the ruff.
body=[
 ((-.022,.127,0),(.111,.060,.059),.020),
 ((-.094,.127,0),(.049,.060,.063),.020),
 ((.043,.132,0),(.053,.064,.055),.020),
 ((.064,.149,0),(.040,.054,.051),.015),
 ((.069,.111,0),(.041,.049,.050),.014),
 ((.071,.134,0),(.041,.055,.060),.013),
 ((.072,.110,-.047),(.025,.035,.025),.011),
 ((.072,.110,.047),(.025,.035,.025),.011),
 ((.085,.091,-.023),(.023,.027,.022),.010),
 ((.085,.091,.023),(.023,.027,.022),.010),
 # cheek-to-ruff directional shoulder drape, integrated into sagital body
 ((.054,.117,-.037),(.038,.040,.027),.011),
 ((.054,.117,.037),(.038,.040,.027),.011),
]
head=[
 # wide rounded wedge, lowered brow and truly compact face
 ((.081,.178,0),(.049,.050,.068),.013),
 ((.099,.157,0),(.045,.040,.069),.013),
 ((.111,.151,-.035),(.032,.029,.034),.012),
 ((.111,.151,.035),(.032,.029,.034),.012),
 ((.132,.141,0),(.025,.019,.035),.010),
 ((.137,.161,0),(.016,.020,.023),.008),
 ((.122,.128,0),(.024,.018,.034),.009),
 # soft ruff locks with directional drop; all are blended into head/neck
 ((.080,.149,-.051),(.033,.031,.028),.011),
 ((.080,.149,.051),(.033,.031,.028),.011),
 ((.067,.128,-.054),(.029,.034,.021),.010),
 ((.067,.128,.054),(.029,.034,.021),.010),
 # soft triangular ear base and progressively narrowed rounded tip, integrated
 # with the head. Outer ear carries flesh/fur rather than a round button.
 ((.077,.219,-.047),(.022,.021,.027),.008),
 ((.077,.219,.047),(.022,.021,.027),.008),
 ((.073,.234,-.057),(.017,.018,.017),.008),
 ((.073,.234,.057),(.017,.018,.017),.008),
 ((.071,.247,-.063),(.011,.012,.011),.006),
 ((.071,.247,.063),(.011,.012,.011),.006),
]
legs=[]
for x in [-.082,.077]:
    for z in [-.039,.039]:
        # high joint transitions smoothly to straight sturdy forearm and round paw
        legs.extend([((x,.100,z),(.027,.039,.025),.011),
                     ((x+.002,.056,z),(.018,.038,.017),.008),
                     ((x+.009,.020,z),(.025,.014,.023),.007)])
tail_points=[(-.109,.137,0),(-.144,.148,.002),(-.175,.169,.005),(-.197,.197,.009),(-.200,.221,.011),(-.182,.242,.014)]
tail_radii=[.016,.024,.026,.023,.016,.010]
def solid(p,eyes=False):
    d=add_shapes(p,body+head+legs)
    # A few broad downward-swept coat locks connected to the ruff, shaped
    # from the actual longhair cheek/chest silhouette. No sharp thin spikes.
    for side in [-1,1]:
        d=smin(d,tube(p,[(.085,.147,side*.051),(.064,.119,side*.065),(.054,.101,side*.061)],[.021,.017,.009]),.009)
        d=smin(d,tube(p,[(.107,.130,side*.033),(.091,.096,side*.043),(.076,.078,side*.036)],[.017,.014,.008]),.008)
    d=smin(d,tube(p,[(.086,.122,0),(.101,.094,0),(.085,.075,0)],[.019,.014,.009]),.008)
    d=smin(d,tube(p,tail_points,tail_radii),.010)
    if eyes:
        # Actual sockets are sculpted inward on the forward face, not beads
        # affixed to the sides. The cap and eyelids will be modeled in JS.
        for side in [-1,1]:
            center=(.140,.185,side*.035)
            hole=ell(p,center,(.020,.015,.021))
            d=-smin(-d,hole,.0032)
            earhole=ell(p,(.097,.238,side*.057),(.014,.018,.013));d=-smin(-d,earhole,.0025)
    return d
field=solid(grid,True)
# Subtle shape rhythm along cheeks/ruff, not noisy fur particles.
X,Y,Z=grid[...,0],grid[...,1],grid[...,2]
ruff=np.exp(-((X-.071)**2/.0014+(Y-.137)**2/.0018))*np.clip((abs(Z)-.027)/.027,0,1)
field-=ruff*.0036*(.4+.6*np.sin(Y*115+X*55+Z*45)**2)
# Surface nets: one point per active voxel, from edge zero intersections.
corner=np.array([[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],int)
edges=[(0,1),(2,3),(4,5),(6,7),(0,2),(1,3),(4,6),(5,7),(0,4),(1,5),(2,6),(3,7)]
corners=np.stack([field[c[0]:c[0]+len(axes[0])-1,c[1]:c[1]+len(axes[1])-1,c[2]:c[2]+len(axes[2])-1] for c in corner],axis=-1)
active=np.argwhere((corners.min(-1)<0)&(corners.max(-1)>=0))
verts=[];ids={}
for c in active:
    vals=corners[tuple(c)]
    pts=[]
    for i,j in edges:
        if (vals[i]<0)==(vals[j]<0):continue
        t=vals[i]/(vals[i]-vals[j]);pts.append(corner[i]+t*(corner[j]-corner[i]))
    ids[tuple(c)]=len(verts);verts.append(lo+STEP*(c+np.mean(pts,axis=0)))
verts=np.array(verts);faces=[]
def quad(c,inside):
    try:a,b,c,d=[ids[tuple(p)] for p in c]
    except KeyError:return
    if inside:faces.extend([[a,b,c],[a,c,d]])
    else:faces.extend([[a,c,b],[a,d,c]])
nx,ny,nz=field.shape
for i,j,k in np.argwhere((field[:-1,:,:]<0)!=(field[1:,:,:]<0)):
    quad([(i,j-1,k-1),(i,j,k-1),(i,j,k),(i,j-1,k)],field[i,j,k]<0)
for i,j,k in np.argwhere((field[:,:-1,:]<0)!=(field[:,1:,:]<0)):
    quad([(i-1,j,k-1),(i-1,j,k),(i,j,k),(i,j,k-1)],field[i,j,k]<0)
for i,j,k in np.argwhere((field[:,:,:-1]<0)!=(field[:,:,1:]<0)):
    quad([(i-1,j-1,k),(i,j-1,k),(i,j,k),(i-1,j,k)],field[i,j,k]<0)
faces=np.array(faces,dtype=np.int32)
# Relax single-grid ridges lightly while preserving coherent sculpt and pose limits.
neighbors=[set() for i in range(len(verts))]
for f in faces:
    for i,j in zip(f,np.roll(f,-1)):neighbors[i].add(j);neighbors[j].add(i)
for pass_ in range(1):
    target=np.array([verts[list(n)].mean(axis=0) if n else verts[i] for i,n in enumerate(neighbors)])
    verts=.78*verts+.22*target
# Distinct broad coherent tortoiseshell regions. Original spatial paint
# pattern, never sampled from the reference photographs.
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lin(hex):
    v=np.array([int(hex[i:i+2],16)/255 for i in (0,2,4)])
    return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def mix(a,b,t):return a*(1-t[...,None])+b*t[...,None]
x,y,z=verts.T
n=np.sin(x*23+y*12+1.3*np.sin(z*25))+.68*np.cos(z*40-x*10+y*11)+.32*np.sin(y*39+z*15)
n+=.95*np.exp(-((x+.076)**2/.0026+(z-.041)**2/.0022+(y-.105)**2/.0032))
n+=.64*np.exp(-((x-.107)**2/.0011+(z+.043)**2/.0011+(y-.194)**2/.0018))
n-=.72*np.exp(-((x-.04)**2/.005+(y-.171)**2/.002+(z-.020)**2/.003))
coat=mix(lin('3f3534'),lin('584235'),smooth(n,-.9,-.18))
coat=mix(coat,lin('8c6245'),smooth(n,.08,.70))
coat=mix(coat,lin('b88b63'),smooth(n,1.00,1.52)*.68)
# Directional lock accents, coherent on the coat rather than random noise.
# A few narrow warm streaks sit on dark masses and trace the ruff's flow.
flow=np.sin(z*77-x*33+y*110+1.1*np.sin(x*40+y*31))
ruffmask=np.exp(-((x-.085)**2/.0019+(y-.139)**2/.0040))*smooth(abs(z),.021,.056)
flankmask=np.exp(-((x+.050)**2/.007+(y-.139)**2/.003))*smooth(abs(z),.030,.064)
coat=mix(coat,lin('9e7957'),smooth(flow,.55,.98)*(.14*ruffmask+.10*flankmask))
coat*= (1-.10*smooth(-flow,.20,.99)*(ruffmask+.50*flankmask))[:,None]
warm=np.exp(-((x-.116)**2/.0016+(y-.123)**2/.0021+(z+.028)**2/.0032))*.45
coat=mix(coat,lin('aa7f58'),warm)
# Subtle asymmetrical muzzle plane, like irregular underfur not a moustache.
muzzle=np.exp(-((x-.137)**2/.00027+(y-.142)**2/.00026+(abs(z)-.021)**2/.00042))*(.30+.23*(z<0));coat=mix(coat,lin('ae835e'),muzzle)
ear=smooth(y,.220,.240)*smooth(x,.075,.092)*np.exp(-((abs(z)-.056)**2/.00028));coat=mix(coat,lin('9c7868'),ear*.53)
# Head and legs blended at real joint positions. Smooth skinning weights
# bind body surface rather than rotating disconnected balls.
weights=np.zeros((len(verts),7)) # body, head, four paws, tail
# Entire broad skull/jaw turns as one, while only the short neck blends.
# The rear brow must not stretch out during the meerkat head counter-turn.
h=smooth(y,.130,.157)*smooth(x,.018,.052)
h=np.maximum(h,smooth(x,.065,.108)*smooth(y,.106,.133))
h=np.maximum(h,smooth(y,.203,.223))
wleg=(1-smooth(y,.077,.124))
hind=1-smooth(x,-.027,.03)
left=smooth(z,-.015,.015)
tail=(1-smooth(x,-.157,-.115))*smooth(y,.106,.145)
weights[:,1]=h*(1-wleg)*(1-tail)
for j,k in enumerate([hind*(1-left),hind*left,(1-hind)*(1-left),(1-hind)*left]):
    weights[:,2+j]=wleg*k*(1-tail)
weights[:,6]=tail
weights[:,0]=np.maximum(0,1-weights[:,1:].sum(axis=1))
weights/=weights.sum(axis=1,keepdims=True)
# Front-facing walnut eyes modeled as actual curved globe caps and lids in
# sculpted orbital sockets. Source photo morphology only; no image texture.
P=verts.tolist();I=faces.tolist();C=coat.tolist();W=weights.tolist()
def point(v,c,w=(0,1,0,0,0,0,0)):
    j=len(P);P.append(list(v));C.append(lin(c).tolist() if isinstance(c,str) else list(c));W.append(list(w));return j
def tri(a,b,c,axis=0,sign=1):
    A,B,D=np.array(P[a]),np.array(P[b]),np.array(P[c])
    if np.cross(B-A,D-A)[axis]*sign<0:b,c=c,b
    I.append([a,b,c])
def xfront(y,z):
    xs=np.linspace(.075,.171,100);p=np.stack([xs,np.full_like(xs,y),np.full_like(xs,z)],axis=-1);q=solid(p,False)
    ix=np.where(q<0)[0]
    if not len(ix):return .105
    k=ix[-1]
    if k==len(xs)-1:return xs[k]
    t=q[k]/(q[k]-q[k+1]);return xs[k]+t*(xs[k+1]-xs[k])
for side in [-1,1]:
    cy=.185;cz=side*.035;N=24;rx=.0206;ry=.0130
    # Dark warm iris around moderate pupils, tiny light reflection; softened
    # lids delineate the eye, in clear front-facing perspective.
    rings=[(.16,'564336'),(.35,'594537'),(.48,'604a39'),(.71,'614b38'),(.89,'4c3b32'),(1.,'30282a'),(1.10,'382e2b'),(1.20,'42352f')]
    center=point((xfront(cy,cz)+.0008,cy,cz),'262124')
    radial=[]
    for k,(r,c) in enumerate(rings):
        q=[]
        for i in range(N):
            t=math.tau*i/N;u=math.cos(t);v=math.sin(t)
            z=cz+rx*r*u;y=cy+ry*r*v*(1-.20*abs(u))*(.91 if v>0 else 1.0)+.0005*side*u*r
            x=xfront(y,z)
            # Inner globe lies in the hollow; the shallow lid rises to skin
            # at the outer ring rather than sitting on top like an eye bead.
            if r<=1:x+=-.0034+.0042*(1-r*r)
            elif r<=1.12:x+=.0007
            else:x+=.00025
            col=lin(c)
            # One oval pupil in the deep brown iris, not concentric rings.
            # Eye aperture is walnut; upper/lower eyelids are low-contrast
            # dark fur, and the pupil gaze is coordinated on both sides.
            if r<=1:
                pupil=1-smooth(math.sqrt((r*u/.44)**2+(r*v/.68)**2),.84,1.10)
                col=col*(1-pupil)+lin('272126')*pupil
            if k==1 and 2<=i<=3:col=col*.32+lin('d1c6b5')*.68
            q.append(point((x,y,z),col))
        radial.append(q)
    for i in range(N):tri(center,radial[0][i],radial[0][(i+1)%N])
    for a,b in zip(radial,radial[1:]):
        for i in range(N):
            j=(i+1)%N;tri(a[i],b[i],a[j]);tri(a[j],b[i],b[j])
# Small rounded triangular nose with real volume, low contrast philtrum.
nose=[(.1555,.1545,-.010),(.1555,.1545,.010),(.159,.1437,0),(.163,.151,0),(.155,.149,0)]
ns=[point(v,'443031' if i!=3 else '513a38') for i,v in enumerate(nose)]
for a,b,c in [(0,2,3),(3,2,1),(0,3,1),(0,4,2),(1,2,4)] :tri(ns[a],ns[b],ns[c])
def ribbon(points,radius,c):
    # Short surface-weighted whiskers and mouth line; narrow and low-cost.
    prev=[]
    for i,v in enumerate(points):
        x,y,z=v
        q=[point((x+radius*math.cos(t),y+radius*math.sin(t),z),c) for t in np.arange(4)*math.pi/2]
        if prev:
            for j in range(4):
                k=(j+1)%4;I.extend([[prev[j],prev[k],q[j]],[prev[k],q[k],q[j]]])
        prev=q
for side in [-1,1]:
    ribbon([(.160,.145,0),(.155,.136,side*.005),(.151,.133,side*.013),(.149,.136,side*.023)],.0009,'4d3432')
    for j in range(2):
        ribbon([(.151,.142-j*.004,side*.027),(.148,.143-j*.005,side*.048),(.139,.144-j*.008,side*.067)],.00045,'b69a7e')
verts=np.array(P);faces=np.array(I);coat=np.array(C);weights=np.array(W)
# Compact little-endian indexed mesh; quantization below .00001 world
# units is well below visible/paw contact tolerance. No texture download.
# 7 normalized byte skin weights per vertex are decoded once.
def b64(a):return base64.b64encode(a.tobytes()).decode('ascii')
out={'p':b64(np.rint(verts*1e5).astype('<i2')),'i':b64(faces.astype('<u2')),'c':b64(np.rint(np.clip(coat,0,1)*65535).astype('<u2')),'w':b64(np.rint(np.clip(weights,0,1)*255).astype('u1')),'n':len(verts)}
target=ROOT/'assets/world/ragamuffin-sculpt-data.js'
target.write_text('// Generated by scripts/studio/sculpt_ragamuffin.py; original surface-net sculpt.\nexport const RAGAMUFFIN_SCULPT='+json.dumps(out,separators=(',',':'))+';\n')
# Optional local diagnostics, never reference photographs or shipping assets.
import os
if os.getenv('RAGAMUFFIN_DIAGNOSTIC'):
    pathlib.Path(os.environ['RAGAMUFFIN_DIAGNOSTIC']).write_text(json.dumps({'p':verts.flatten().tolist(),'i':faces.flatten().tolist(),'c':coat.flatten().tolist(),'w':weights.flatten().tolist()}))
print('vertices',len(verts),'triangles',len(faces),'bounds',verts.min(0),verts.max(0),'bytes',target.stat().st_size)
