"""Original Emberstone light station: high-resolution offline surface relief bake
to a single same-size game atlas, explicit UV topology and native low-poly mesh.
Historical user brand uses 3 red bands on a warm white shaft, red cupola and
amber optic (user's pre-Beam Lighthouse icon). No external textures, no lights.
All source editable; exported GLB is compatible with the original station.
"""
from pathlib import Path
import math,json,struct,io,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'assets/world/models';OUT.mkdir(exist_ok=True)
RNG=np.random.default_rng(8037)
# 2x source atlas. Offline height/normal & contact bake only. Runtime uses 1 sample.
S=2048;atlas=np.zeros((S,S,3),dtype=np.uint8)
cells={'shaft':(8,8,752,752),'roof':(776,8,240,240),'iron':(776,264,240,240),'brass':(776,520,240,240),'stone':(8,776,240,240),'wood':(264,776,240,240),'glass':(520,776,240,240),'redbase':(776,776,240,240)}
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rgb(c):return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
def put(key,tex):
 x,y,w,h=cells[key];x*=2;y*=2;w*=2;h*=2;atlas[y:y+h,x:x+w]=np.clip(tex,0,255).astype(np.uint8)
 atlas[y-12:y,x:x+w]=atlas[y:y+1,x:x+w];atlas[y+h:y+h+12,x:x+w]=atlas[y+h-1:y+h,x:x+w]
 atlas[y-12:y+h+12,x-12:x]=atlas[y-12:y+h+12,x:x+1];atlas[y-12:y+h+12,x+w:x+w+12]=atlas[y-12:y+h+12,x+w-1:x+w]
def noise(n,m,sig):z=gaussian_filter(RNG.normal(size=(n,m)),sig,mode='wrap');return z/max(z.std(),1e-5)
def shade_height(h,amt=.06):
 dy,dx=np.gradient(h);n=np.stack([-dx,-dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);li=np.array([-.48,-.40,.78]);return 1+amt*((n@li)-.78)
# Continuous cylindrical chart, exact brand band proportions on the physical
# .48..2.68 shaft. Fine joints beneath paint and restrained weathering.
n=1504;V,U=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n),indexing='ij')
Y=2.68-2.20*V;theta=U*2*math.pi
edges=[.48,.575,1.013,1.430,1.846,2.262,2.68];red=np.zeros(Y.shape,bool)
for a,b in [(edges[1],edges[2]),(edges[3],edges[4]),(edges[5],edges[6]+.01)]:red|=(Y>=a)&(Y<b)
base=np.where(red[:,:,None],rgb('#C02A20'),rgb('#FCFBF7'))
# Fine laid masonry, staggered stone length and subtly worn mortar. Real
# plaster is almost smooth; avoid oversized fake bricks.
row=np.floor((Y-.48)/.095);t=(Y-.48)/.095-row;u=(U*34+(row%2)*.5);f=u-np.floor(u)
edge=np.minimum(np.minimum(t,1-t),np.minimum(f,1-f));seam=1-smooth(.013,.040,edge);height=smooth(.014,.062,edge)*.7+noise(n,n,1.3)*.018+noise(n,n,8)*.028
var=(noise(n,n,3)*.014+noise(n,n,26)*.023+noise(n,n,85)*.025)
# Bake subtle grime and windward wear (not changing the band identity).
D0=(1-smooth(.48,.68,Y))*.13+smooth(2.48,2.68,Y)*.13
WINDOWS=[(0.,1.08),(.25,1.16),(.50,1.10),(.75,1.92),(0.,1.97),(.50,1.86)]
for a,yy in WINDOWS:
 da=np.minimum(abs(U-a),1-abs(U-a))
 # Contact shading around the real projected window openings; rain trail.
 D0+=.075*np.exp(-(da/.036)**2-((Y-yy-.13)/.18)**2)+.045*np.exp(-(da/.013)**2-((Y-yy+.08)/.24)**2)
sun=.89+.10*np.cos(theta-.4);sun=np.clip(sun,.79,.99)
wet=np.maximum(0,noise(n,n,19))*.025
shade=(1+var-seam*.047-D0-wet)*shade_height(height,.24)*sun
# Cool sky on the shadow side; warm afternoon grazing the painted face.
base*=shade[:,:,None];base+=np.stack([2*np.sin(theta+.4),1*np.sin(theta+.4),-1.4*np.sin(theta+.4)],-1)
put('shaft',base)
for key,c0 in [('roof','#A4231B'),('iron','#3C3432'),('brass','#BD9457'),('stone','#8A8170'),('wood','#6B4E36'),('glass','#3B5B59'),('redbase','#751E18')]:
 n=480;V,U=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n),indexing='ij')
 broad=noise(n,n,16);fine=noise(n,n,1.3);grain=noise(n,n,6);height=.04*fine+.09*grain
 variation=.035*broad+.018*fine+.025*grain
 if key=='roof':
  # Fine oxidized enamel and joint weathering on formed metal ribs.
  variation+=.045*np.cos(U*2*math.pi)+.018*np.sin(V*50+U*13);height+=.04*np.sin(U*40)
 elif key=='brass':
  variation+=.13*np.exp(-((U-.33)/.10)**2)-.10*np.exp(-((U-.79)/.16)**2)+.028*np.sin(V*100);height+=.025*np.sin(V*100)
 elif key=='iron':
  variation+=.045*np.cos(U*math.pi*2)
 elif key=='stone':
  q=abs(np.sin((V*4+.10*np.sin(U*8))*math.pi));variation-=.065*np.exp(-q*q*35);height+=.05*q
 elif key=='wood':
  g=np.sin(U*85+np.sin(V*12)*.7);variation+=.055*g;height+=.035*g
 elif key=='glass':
  variation+=.13*np.exp(-((U+V-.76)/.28)**2)+.045*np.exp(-((U+V-.92)/.03)**2)
 tex=rgb(c0)*(1+variation)[:,:,None]*shade_height(height,.45)[:,:,None]
 put(key,tex)
im=Image.fromarray(atlas).resize((1024,1024),Image.Resampling.LANCZOS);buf=io.BytesIO();im.save(buf,format='WEBP',quality=94,method=6);image_bytes=buf.getvalue()
# Geometry. Each face has its own UV chart; shaft uses continuous native UV.
# Large profiles are actually chamfered, not faked by projected pigment.
P=[];N=[];UV=[];GP=[];GN=[];GC=[]
def uv(key,u,v):
 x,y,w,h=cells[key];return [(x+.5+(w-1)*u)/1024,(y+.5+(h-1)*v)/1024]
def norm(v):v=np.asarray(v,float);return v/max(np.linalg.norm(v),1e-12)
def tri(a,b,c,key,uvs=None,ns=None,expect=None,glow=None):
 Q=np.asarray([a,b,c],float);nn=norm(np.cross(Q[1]-Q[0],Q[2]-Q[0]));us=uvs or [(0,0),(1,0),(1,1)];nnn=np.tile(nn,(3,1)) if ns is None else np.asarray(ns)
 if expect is not None and np.dot(nn,expect)<0:Q=Q[[0,2,1]];nnn=nnn[[0,2,1]];us=[us[i] for i in [0,2,1]];nn=-nn
 if ns is None:nnn=np.tile(nn,(3,1))
 if glow is None:P.extend(Q);N.extend(nnn);UV.extend([uv(key,*u) for u in us])
 else:GP.extend(Q);GN.extend(nnn);GC.extend([glow]*3)
def quad(a,b,c,d,key,expect=None,glow=None):
 tri(a,b,c,key,[(0,1),(1,1),(1,0)],expect=expect,glow=glow);tri(a,c,d,key,[(0,1),(1,0),(0,0)],expect=expect,glow=glow)
def profile(rows,n,key,z0=-.25,scaleZ=1,ang=0,shaft=False,glow=None,smoothN=False,caps=True):
 # rows bottom-to-top, radius; flat normals for ashlar, curved explicit
 # normals for the shaft and enamel roof.
 def pt(r,y,t):return np.array([r*math.sin(t),y,z0+scaleZ*r*math.cos(t)])
 for j,((y0,r0),(y1,r1)) in enumerate(zip(rows,rows[1:])):
  for i in range(n):
   t0=ang+i*math.tau/n;t1=ang+(i+1)*math.tau/n;A,B,C,D=pt(r0,y0,t0),pt(r0,y0,t1),pt(r1,y1,t1),pt(r1,y1,t0);e=[math.sin((t0+t1)*.5),0,math.cos((t0+t1)*.5)]
   if smoothN or shaft:
    dr=(r1-r0)/(y1-y0);normal=lambda t:norm([math.sin(t),-dr,math.cos(t)/scaleZ]);q0,q1=normal(t0),normal(t1)
    v0=np.clip((2.68-y0)/2.20,0,1) if shaft else 1-(y0-rows[0][0])/(rows[-1][0]-rows[0][0]);v1=np.clip((2.68-y1)/2.20,0,1) if shaft else 1-(y1-rows[0][0])/(rows[-1][0]-rows[0][0])
    us=[(i/n,v0),((i+1)/n,v0),((i+1)/n,v1),(i/n,v1)]
    tri(A,B,C,key,[us[i] for i in [0,1,2]],[q0,q1,q1],e,glow);tri(A,C,D,key,[us[i] for i in [0,2,3]],[q0,q1,q0],e,glow)
   else:quad(A,B,C,D,key,e,glow)
 if not caps:return
 for y,r,normY in [(rows[0][0],rows[0][1],-1),(rows[-1][0],rows[-1][1],1)]:
  for i in range(1,n-1):tri(pt(r,y,ang),pt(r,y,ang+i*math.tau/n),pt(r,y,ang+(i+1)*math.tau/n),key,expect=[0,normY,0],glow=glow)
def box(x,y,z,w,h,d,key,ang=0,pitch=0,glow=None):
 # y is base, optional physical pitch around x. UV per fitted face.
 A=np.array([[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-w/2,h,-d/2],[w/2,h,-d/2],[w/2,h,d/2],[-w/2,h,d/2]],float)
 cy,sy=math.cos(ang),math.sin(ang);cp,sp=math.cos(pitch),math.sin(pitch);rx=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
 A=A@rx.T@ry.T+[x,y,z]
 for I in [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]:
  Q=A[I];quad(*Q,key,expect=Q.mean(0)-A.mean(0),glow=glow)
def rb(a,r,y,w,h,d,key,z0=-.25,glow=None):box(math.sin(a)*r,y,z0+math.cos(a)*r,w,h,d,key,a,glow=glow)
def arch(a,r,y,w,h,door=False):
 # Recessed glass/door panel, carved frame and wedge-colored arch with
 # continuous fit to tapered surface. Sills actually project from facade.
 rb(a,r-.004,y,w+.052,h+.04,.062,'stone');rb(a,r+.034,y+.026,w,h-.016,.014,'wood' if door else 'glass')
 for u in [-w/2,w/2]:
  aa=a+u/r;rb(aa,r+.050,y+.014,.022,h+.021,.030,'iron')
 if not door:
  rb(a,r+.051,y+.05,.018,h-.045,.027,'iron');rb(a,r+.053,y+h*.53,w*.89,.016,.024,'iron')
 else:rb(a+.095,r+.054,y+h*.48,.029,.035,.028,'brass')
 rb(a,r+.038,y-.021,w+.095,.032,.105,'stone')
 q=[]
 for i in range(6):
  t0=i*math.pi/6;t1=(i+1)*math.pi/6
  def v(t,rr,dep):
   u=rr*math.cos(t);return [math.sin(a)*(r+dep)+math.cos(a)*u,y+h+rr*math.sin(t),-.25+math.cos(a)*(r+dep)-math.sin(a)*u]
  A=v(t0,w*.5,.039);B=v(t1,w*.5,.039);C=v(t1,w*.5+.038,.070);D=v(t0,w*.5+.038,.070);quad(A,B,C,D,'stone',[math.sin(a),0,math.cos(a)])
# Grounded ashlar base fits exact original visible bounds. No increased collider.
profile([(0,.89),(.045,.98),(.14,.98),(.20,.90)],12,'stone',z0=0,scaleZ=.91/.98)
profile([(.20,.85),(.24,.84),(.38,.80),(.43,.74)],12,'redbase',z0=-.015,scaleZ=.91)
# Shaft cylindrical UV and robust same original local envelope.
profile([(0.43,.66),(.48,.65),(.575,.636),(1.013,.589),(1.43,.542),(1.846,.497),(2.262,.451),(2.68,.412)],24,'shaft',shaft=True)
for a,y in WINDOWS:
 r=.65-.24*(y-.48)/2.20;arch(a*math.tau,r,y,.14,.235)
arch(0,.632,.505,.255,.48,True)
# Near working gallery console integrated in original footprint. Stepped
# stone footing, fitted brass tablet and recessed oak panel on front.
box(0,.34,.615,.63,.20,.39,'stone');box(0,.54,.615,.66,.055,.43,'redbase')
box(0,.596,.595,.59,.033,.34,'brass',pitch=.15);box(0,.638,.607,.48,.017,.25,'iron',pitch=.15)
for i,w in enumerate([.36,.31,.28]):box(-.02,.656-.012*i,.57+.055*i,w,.009,.018,'brass',pitch=.15)
# True gallery cornice, bracketed balcony and bronze-clamped railings.
profile([(2.63,.412),(2.67,.45),(2.71,.50),(2.75,.55),(2.79,.575),(2.83,.55)],20,'redbase')
profile([(2.81,.546),(2.835,.58),(2.856,.58),(2.875,.55)],20,'brass')
for i in range(10):
 a=i*math.tau/10;rb(a,.515,2.72,.065,.13,.118,'iron')
# Eight frame uprights leave optic fully visible, attached to roof and deck.
for i in range(8):
 a=i*math.tau/8;rb(a,.443,2.84,.051,.52,.058,'iron');rb(a,.444,2.85,.067,.040,.071,'brass');rb(a,.444,3.33,.065,.035,.072,'brass')
# Slender gallery rail, dark recessed edge (small real silhouette).
for i in range(10):
 a=i*math.tau/10;rb(a,.548,2.86,.023,.16,.023,'iron')
profile([(3.012,.552),(3.031,.552)],16,'iron',caps=False)
# Optic centered at exact quest origin y=2.98,z=-.25. Original amber source
# visible from every normal view; no shader animation/no point light.
profile([(2.76,.23),(2.80,.26),(3.16,.26),(3.20,.23)],12,'brass',glow=(1.0,.71,.27),smoothN=True)
for yy in [2.80,2.89,2.98,3.07,3.16]:
 profile([(yy-.017,.253),(yy,.282),(yy+.017,.253)],12,'brass',glow=(1.0,.84,.44),smoothN=True,caps=False)
# Red enamel domed roof, deep cornice and brass weathered ring. 
profile([(3.34,.49),(3.37,.56),(3.405,.59),(3.447,.56)],20,'redbase')
profile([(3.405,.58),(3.45,.565),(3.54,.49),(3.64,.36),(3.72,.19),(3.765,.058)],24,'roof',smoothN=True)
for i in range(8):
 t=i*math.tau/8
 for (y0,r0),(y1,r1) in zip([(3.45,.565),(3.54,.49),(3.64,.36),(3.72,.19)],[(3.54,.49),(3.64,.36),(3.72,.19),(3.765,.058)]):
  def pt(r,y,a):return [r*math.sin(a),y,-.25+r*math.cos(a)]
  A=pt(r0+.007,y0,t-.012);B=pt(r0+.007,y0,t+.012);C=pt(r1+.007,y1,t+.012);D=pt(r1+.007,y1,t-.012);quad(A,B,C,D,'redbase',[math.sin(t),1,math.cos(t)])
profile([(3.765,.06),(3.79,.042),(3.802,.025)],10,'brass')
# Two original low lamps, restrained amber window and iron trim.
for x in [-.75,.75]:
 box(x,.24,.53,.23,.11,.23,'stone');box(x,.35,.53,.18,.22,.17,'iron')
 box(x,.39,.621,.11,.13,.014,'brass',glow=(.95,.65,.25));box(x,.57,.53,.22,.035,.22,'redbase')
# Export GLB native named meshes compatible with old loader, one material + one lens.
def arr(a,n):return np.asarray(a,dtype='<f4').reshape(-1,n)
P0,N0,U0,G0,GN0,GC0=arr(P,3),arr(N,3),arr(UV,2),arr(GP,3),arr(GN,3),arr(GC,3)
blob=bytearray();views=[];access=[]
def view(b,target=None):
 while len(blob)%4:blob.append(0)
 o=len(blob);blob.extend(b);v={'buffer':0,'byteOffset':o,'byteLength':len(b)}
 if target is not None:v['target']=target
 views.append(v);return len(views)-1
def acc(a):
 k=view(a.tobytes(),34962);v={'bufferView':k,'componentType':5126,'count':len(a),'type':'VEC'+str(a.shape[1]),'min':a.min(0).tolist(),'max':a.max(0).tolist()};access.append(v);return len(access)-1
def mesh(n,attrs,mat):return {'name':n,'primitives':[{'attributes':{k:acc(v) for k,v in attrs.items()},'material':mat,'mode':4}]}
meshes=[mesh('BeaconOpaque',{'POSITION':P0,'NORMAL':N0,'TEXCOORD_0':U0},0),mesh('BeaconGlow',{'POSITION':G0,'NORMAL':GN0,'TEXCOORD_0':np.zeros((len(G0),2),dtype='<f4'),'COLOR_0':GC0},1)]
iv=view(image_bytes)
j={'asset':{'version':'2.0','generator':'Wren original high-to-low Emberstone'},'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':[{'name':'BeaconOpaque','mesh':0},{'name':'BeaconGlow','mesh':1}],'meshes':meshes,'materials':[{'name':'Emberstone baked native atlas','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.90}},{'name':'Native Amber optic','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.7}}],'textures':[{'sampler':0,'extensions':{'EXT_texture_webp':{'source':0}}}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':iv,'mimeType':'image/webp'}],'buffers':[{'byteLength':len(blob)}],'bufferViews':views,'accessors':access}
a=json.dumps(j,separators=(',',':')).encode();a+=b' '*((-len(a))%4);blob.extend(b'\x00'*((-len(blob))%4));output=struct.pack('<III',0x46546c67,2,12+8+len(a)+8+len(blob))+struct.pack('<II',len(a),0x4e4f534a)+a+struct.pack('<II',len(blob),0x004e4942)+blob
(OUT/'emberstone-beacon.glb').write_bytes(output)
# Persist editable analytical proof for independent offline model inspection.
np.savez_compressed('/tmp/wren-emberstone-model.npz',P=P0,N=N0,UV=U0,GP=G0,GN=GN0,GC=GC0)
im.save('/tmp/wren-emberstone-atlas.png')
print({'opaque_triangles':len(P0)//3,'optic_triangles':len(G0)//3,'opaque_bounds':[P0.min(0).tolist(),P0.max(0).tolist()],'optic_bounds':[G0.min(0).tolist(),G0.max(0).tolist()],'atlas':[1024,1024],'webp':len(image_bytes),'glb':len(output)})
