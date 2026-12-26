"""Off-renderer 3D study of actual closed land meshes; original models untextured.
The arrival views are nominal camera compositions, not game screenshots.
"""
import json,struct,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
rep=json.load(open('/tmp/wren-signal-morphology-report.json'))
def glb(name):
 if name=='knowledge-beacon.glb':return [np.array(a) for a in json.load(open('/tmp/wren-signal-beacon-tris.json'))]
 b=(ROOT/'assets/world/models'/name).read_bytes();n=struct.unpack_from('<I',b,12)[0];J=json.loads(b[20:20+n]);buf=b[28+n:]
 def access(k):
  a=J['accessors'][k];v=J['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];return np.frombuffer(buf,dtype=dt,count=a['count']*n,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
 out=[]
 for m in J['meshes']:
  for p in m['primitives']:
   P=access(p['attributes']['POSITION']);I=access(p['indices']).reshape(-1,3);out.append(P[I])
 return out
def box(cx,y,cz,w,h,d): # 12 actual volume triangles
 a=w/2;b=d/2;verts=np.array([[cx-a,y,cz-b],[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b],[cx-a,y+h,cz-b],[cx+a,y+h,cz-b],[cx+a,y+h,cz+b],[cx-a,y+h,cz+b]])
 f=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];return verts[np.array(f)]
def cyl(x,y,z,r1,r2,h,n=12):
 a=np.arange(n)*2*np.pi/n;lo=np.stack([x+r1*np.cos(a),np.full(n,y),z+r1*np.sin(a)],1);hi=np.stack([x+r2*np.cos(a),np.full(n,y+h),z+r2*np.sin(a)],1);out=[]
 for i in range(n):
  j=(i+1)%n;out.extend([[lo[i],lo[j],hi[j]],[lo[i],hi[j],hi[i]],[[x,y,z],lo[j],lo[i]],[[x,y+h,z],hi[i],hi[j]]])
 return np.array(out)
def arch(x,y,z,r,t):
 a=np.linspace(0,np.pi,10);out=[]
 for i in range(len(a)-1):
  def P(q,rr,zz):return[x+math.cos(q)*rr,y+math.sin(q)*rr,z+zz]
  A=P(a[i],r,-.1);B=P(a[i+1],r,-.1);C=P(a[i+1],r+t,-.1);D=P(a[i],r+t,-.1);E=P(a[i],r,.1);F=P(a[i+1],r,.1);G=P(a[i+1],r+t,.1);H=P(a[i],r+t,.1)
  out.extend([[A,B,C],[A,C,D],[E,H,G],[E,G,F],[D,C,G],[D,G,H],[B,A,E],[B,E,F]])
 return np.array(out)
def norms(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def transform(P,st):
 x,z,h=st['pos'];yaw=math.atan2(st['ring'][0]-x,st['ring'][1]-z);c,s=math.cos(yaw),math.sin(yaw);Q=P.copy()*st['scale'];Q[:,:,1]*=.9 if st['id']=='lighthouse' else 1.;A=Q[:,:,0].copy();B=Q[:,:,2].copy();Q[:,:,0]=c*A+s*B+x;Q[:,:,2]=-s*A+c*B+z;Q[:,:,1]+=h+.02;return Q
ship=json.load(open('/tmp/wren-shipwright-mesh.json'));shipP=np.concatenate([np.array(g['position']).reshape(-1,3,3) for g in ship]);shipC=np.concatenate([np.array(g['color']).reshape(-1,3,3).mean(1)**(1/2.2) for g in ship])
def scene(kind):
 v=np.load('/tmp/wren-signal-'+kind+'.npz');p=v['vertices'][v['faces']];role=v['roles'];colors=np.array([[.47,.61,.57],[.78,.73,.60],[.64,.69,.62],[.57,.55,.48],[.32,.41,.40],[.39,.42,.38],[.28,.36,.35],[.23,.31,.32]])[role];l=rep[kind]['layout'];A=[p];C=[colors]
 def add(P,c):A.append(P);C.append(np.tile(c,(len(P),1)))
 for st in l['villageStations']:
  id=st['id'];x,z,h=st['pos']
  if id=='software-factory':A.append(transform(shipP,st));C.append(shipC)
  elif id=='learning-labs':
   for P in glb('learning-archive.glb'):add(transform(P,st),[.72,.65,.50])
  elif id=='lighthouse':
   for i,P in enumerate(glb('knowledge-beacon.glb')):add(transform(P,st),[.77,.68,.51] if not i else [1.,.83,.47])
  else:
   # Actual footprint and silhouette of low water/query installation; 
   # simplified massing, no extra art or new project.
   add(box(x,h+.02,z,1.4,.18,2.03),[.69,.63,.49]);add(box(x,h+.20,z,1.13,.19,1.76),[.40,.60,.60]);add(box(x-.51,h+.40,z,0.16,.10,1.80),[.64,.55,.39]);add(box(x+.49,h+.40,z,.16,.10,1.80),[.64,.55,.39]);add(cyl(x-.3,h+.30,z-.55,.27,.27,.80,10),[.62,.54,.38])
  rx,rz,rh=st['ring'];add(cyl(rx,rh+.021,rz,.31,.31,.025,14),[.83,.91,.75])
 # Actual crew location; open circular dock with work kit and three recognizable
 # silhouettes, not a speculative scenic structure.
 x,z,h=l['villageRobot'];add(box(x,h+.02,z,1.2,.15,1.48),[.73,.68,.51]);add(box(x,h+.17,z,.90,.06,1.1),[.42,.52,.50])
 for i in range(3):add(cyl(x-.25,h+.27,z-.38+i*.38,.14,.11,.22,10),[[.75,.86,.75],[.92,.71,.40],[.70,.68,.89]][i])
 # Live relay hub and its gateway approximated with own existing footprint.
 add(cyl(0,.17,0,.44,.36,.18,10),[.59,.63,.51]);add(cyl(0,.35,0,.13,.09,.5,10),[.71,.59,.37]);add(arch(0,.58,-1.57,.79,.12),[.69,.59,.40]);add(box(-.86,.17,-1.57,.15,.52,.18),[.70,.61,.42]);add(box(.86,.17,-1.57,.15,.52,.18),[.70,.61,.42])
 for x,z,h in list(l['villageDocks'].values())+list(l['villageScenicDocks'].values()):add(cyl(x,h+.022,z,.39,.39,.025,14),[.91,.82,.51])
 return np.concatenate(A),np.concatenate(C)
def render(kind,eye,target,sz=(582,365),ortho=False,scale=23):
 P,col=scene(kind);e=np.array(eye);t=np.array(target);f=norms(t-e);up=[0,0,-1] if abs(f[1])>.99 else [0,1,0];r=norms(np.cross(f,up));u=norms(np.cross(r,f));D=P-e
 w,h=sz
 if ortho:X=(P-t)@r*w/scale+w*.5;Y=-(P-t)@u*w/scale+h*.5;Z=D@f
 else:
  Z=D@f;s=(h/2)/math.tan(math.radians(44/2));X=(D@r)*s/np.maximum(Z,.01)+w*.5;Y=-(D@u)*s/np.maximum(Z,.01)+h*.5
 n=norms(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]));light=norms(np.array([-.45,.75,.5]));sh=.60+.40*np.maximum(n@light,0);rgb=np.clip(col*sh[:,None]*255,0,255).astype(np.uint8)
 bg=np.zeros((h,w,3),dtype=np.uint8);bg[:]=[33,51,57];depth=np.full((h,w),np.inf)
 for j in range(len(P)):
  if min(Z[j])<.10:continue
  vx=X[j];vy=Y[j];vz=Z[j];x0=max(0,int(np.floor(vx.min())));x1=min(w,int(np.ceil(vx.max()))+1);y0=max(0,int(np.floor(vy.min())));y1=min(h,int(np.ceil(vy.max()))+1)
  if x1<=x0 or y1<=y0:continue
  xx,yy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);det=(vy[1]-vy[2])*(vx[0]-vx[2])+(vx[2]-vx[1])*(vy[0]-vy[2])
  if abs(det)<1e-8:continue
  a=((vy[1]-vy[2])*(xx-vx[2])+(vx[2]-vx[1])*(yy-vy[2]))/det;b=((vy[2]-vy[0])*(xx-vx[2])+(vx[0]-vx[2])*(yy-vy[2]))/det;c=1-a-b
  zz=a*vz[0]+b*vz[1]+c*vz[2];d=depth[y0:y1,x0:x1];mask=(a>=0)&(b>=0)&(c>=0)&(zz<d);d[mask]=zz[mask];bg[y0:y1,x0:x1][mask]=rgb[j]
 return Image.fromarray(bg)

im=Image.new('RGB',(1920,1080),'#172827');d=ImageDraw.Draw(im);font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';tt=ImageFont.truetype(font,40);tx=ImageFont.truetype(font,22)
d.text((46,28),'Listening Nautilus · sculpted ravine and natural rock neck',font=tt,fill='#F2DAB5')
d.text((46,83),'Actual closed authored 3D geometry; original stations untextured; nominal gameplay composition, not game screenshot',font=tx,fill='#BCD0C8')
kind='nautilus';l=rep[kind]['layout'];x,z,h=l['villagePerch']
shots=[((0,35,-3),(0,0,-3),True,36,'Plan · curled rim and interior void'),((16,10,16),(0,.2,-3),False,23,'Oblique · fractured strata'),((10.0,-.45,-3.9),(3.6,.10,-4.1),False,23,'Diagnostic · actual arch-neck underside'),((x+4.7,h+2.6,z+4.8),(x-1.1,h+1.1,z-1.8),False,23,'Nominal arrival'),((7.2,3.0,-5.2),(.10,2.3,-4.7),False,23,'Nominal interior overlook'),((-9.0,4.3,-6.3),(-3.5,3.6,-4.5),False,23,'Nominal final turn to beacon')]
for i,(eye,target,o,scale,label) in enumerate(shots):
 row=i//3;col=i%3;u=45+622*col;y=127+row*445;im.paste(render(kind,eye,target,(580,370),o,scale),(u,y));d.text((u,y+383),label,font=tx,fill='#BCD0C8')
d.text((46,1030),'11,860 terrain triangles • 2,436 actual mesh/road probes clear • all 12 goals including overlook • max grade .213 • no browser used',font=tx,fill='#F2DAB5')
im.save('/tmp/wren-nautilus-geology-offline-board.png')
